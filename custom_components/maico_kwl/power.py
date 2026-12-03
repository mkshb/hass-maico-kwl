"""The unit's own power meter and the values it adds.

The user picks the power (and optionally the energy) sensor of a meter that
measures this unit alone, heaters on the same circuit included. Together with
the polled registers that gives the specific fan power (SPI) and the
coefficient of performance (COP) of the heat recovery. The energy the unit
draws is split into ventilation energy and heating energy (while a heater may
be on), and the recovered heat over the ventilation energy of the running
calendar year is the annual performance factor. The rise of the fans' power,
scaled to one airflow, since the last filter change is the filter resistance. The totals are
kept in a store of their own. A PTC heater that is on while the meter sees
no more than the fans draw is reported as a problem.
"""

from __future__ import annotations

from collections.abc import Callable
from datetime import datetime
from typing import Any

from homeassistant.const import (
    STATE_UNAVAILABLE,
    STATE_UNKNOWN,
    UnitOfEnergy,
    UnitOfPower,
)
from homeassistant.core import (
    Event,
    EventStateChangedData,
    HomeAssistant,
    State,
    callback,
)
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util
from homeassistant.util.unit_conversion import EnergyConverter, PowerConverter

from .const import DOMAIN
from .coordinator import MaicoCoordinator
from .derived import (
    FILTER_DUE,
    HEATER_CHECK_DELAY,
    MAX_FAN_POWER,
    MIN_SPI_AIRFLOW,
    FILTER_RESET_DAYS,
    FILTER_SETTLE_TIME,
    HEAT_RECOVERY_SOURCES,
    MAX_UNIT_POWER,
    FilterResistance,
    RecoveryIntegrator,
    airflow_band,
    coefficient_of_performance,
    fan_power_at_100,
    heat_recovery_power,
    heating_active,
    max_energy_gap,
    performance_factor,
    recovery_counts,
    specific_fan_power,
    valid_input,
)

SPI_SOURCES = ("airflow_supply", "airflow_exhaust")

STORAGE_VERSION = 1
# The totals are written at most this often, and on unload.
SAVE_DELAY = 60  # seconds


def _number(state: State | None) -> float | None:
    """The numeric state of a source entity, or None."""
    if state is None or state.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
        return None
    try:
        return float(state.state)
    except ValueError:
        return None


def power_in_watt(state: State | None) -> float | None:
    """The power of a source entity in W (no unit counts as W)."""
    value = _number(state)
    if value is None:
        return None
    unit = state.attributes.get("unit_of_measurement") if state else None
    if unit is None or unit == UnitOfPower.WATT:
        return value
    if unit not in PowerConverter.VALID_UNITS:
        return None
    return PowerConverter.convert(value, unit, UnitOfPower.WATT)


def energy_in_kwh(state: State | None) -> float | None:
    """The energy of a source entity in kWh (no unit counts as kWh)."""
    value = _number(state)
    if value is None:
        return None
    unit = state.attributes.get("unit_of_measurement") if state else None
    if unit is None or unit == UnitOfEnergy.KILO_WATT_HOUR:
        return value
    if unit not in EnergyConverter.VALID_UNITS:
        return None
    return EnergyConverter.convert(value, unit, UnitOfEnergy.KILO_WATT_HOUR)


def _stored_float(data: dict[str, Any], key: str) -> float:
    value = data.get(key)
    return float(value) if isinstance(value, (int, float)) else 0.0


class PowerMeter:
    """Follows the meter's entities and the polls of the unit."""

    def __init__(
        self,
        hass: HomeAssistant,
        entry_id: str,
        coordinator: MaicoCoordinator,
        power_entity: str | None,
        energy_entity: str | None,
    ) -> None:
        self._hass = hass
        self._store: Store[dict[str, Any]] = Store(
            hass, STORAGE_VERSION, self.storage_key(entry_id)
        )
        self.coordinator = coordinator
        self.power_entity = power_entity
        self.energy_entity = energy_entity
        # Latest power draw in W, None while the meter gives none.
        self.power: float | None = None
        self._listeners: list[Callable[[], None]] = []
        self._unsubscribe: list[Callable[[], None]] = []
        self._save_pending = False
        # Energy drawn so far, in kWh, split by whether a heater may be on.
        self.ventilation_energy = 0.0
        self.heating_energy = 0.0
        # Last reading of the energy sensor: time, kWh.
        self._last_energy: tuple[datetime, float] | None = None
        # Without an energy sensor the power is integrated: time and power
        # in W of the last step.
        self._last_step: tuple[datetime, float | None] | None = None
        # Whether a heater may have been on since the last energy was added.
        self._heating_seen = False
        # Totals of the running calendar year (local time), in kWh.
        self.year = dt_util.now().year
        self.year_recovered_energy = 0.0
        self.year_ventilation_energy = 0.0
        # The same totals of today (local time), for today's factor: over the
        # same intervals, unlike the daily statistics of two counters that
        # may have started at different times.
        self.day = dt_util.now().date().isoformat()
        self.day_recovered_energy = 0.0
        self.day_ventilation_energy = 0.0
        self._recovery = RecoveryIntegrator()
        # Filter resistance, the last remaining days per filter (to see a
        # filter change) and the airflow band with the time it was entered.
        self._filter = FilterResistance()
        self._filter_remaining: dict[str, float] = {}
        self._band: tuple[str, datetime] | None = None
        # Since when the PTC heater is on, None while off.
        self._heater_since: datetime | None = None

    @staticmethod
    def storage_key(entry_id: str) -> str:
        return f"{DOMAIN}.{entry_id}.meter"

    @staticmethod
    async def async_remove_store(hass: HomeAssistant, entry_id: str) -> None:
        """Delete the stored totals of a removed entry."""
        await Store[dict[str, Any]](
            hass, STORAGE_VERSION, PowerMeter.storage_key(entry_id)
        ).async_remove()

    async def async_start(self) -> None:
        """Read the current values and follow the meter and the polls."""
        stored = await self._store.async_load()
        if isinstance(stored, dict):
            self._restore(stored)
        now = dt_util.utcnow()
        if self.power_entity:
            self.power = power_in_watt(self._hass.states.get(self.power_entity))
            self._last_step = (now, self.power)
        if self.energy_entity:
            energy = energy_in_kwh(self._hass.states.get(self.energy_entity))
            self._last_energy = None if energy is None else (now, energy)
        self._heating_seen = self.heating
        # The first poll ran before: its reading starts the recovered heat,
        # the filter and airflow tracking.
        self._add_recovered(now)
        self._track_filter(now)
        self._track_heater(now)
        sources = [e for e in (self.power_entity, self.energy_entity) if e]
        self._unsubscribe.append(
            async_track_state_change_event(self._hass, sources, self._handle_source)
        )
        self._unsubscribe.append(self.coordinator.async_add_listener(self._handle_poll))

    @callback
    def stop(self) -> None:
        """Stop following the meter and the polls."""
        while self._unsubscribe:
            self._unsubscribe.pop()()

    async def async_stop(self) -> None:
        """Stop and store the totals, on unload of the entry."""
        self.stop()
        await self._store.async_save(self._data())

    def _restore(self, stored: dict[str, Any]) -> None:
        self.ventilation_energy = _stored_float(stored, "ventilation_energy")
        self.heating_energy = _stored_float(stored, "heating_energy")
        year = stored.get("year")
        if isinstance(year, int):
            self.year = year
            self.year_recovered_energy = _stored_float(stored, "year_recovered_energy")
            self.year_ventilation_energy = _stored_float(
                stored, "year_ventilation_energy"
            )
        day = stored.get("day")
        if isinstance(day, str):
            self.day = day
            self.day_recovered_energy = _stored_float(stored, "day_recovered_energy")
            self.day_ventilation_energy = _stored_float(
                stored, "day_ventilation_energy"
            )
        self._roll_year()
        filter_data = stored.get("filter")
        if isinstance(filter_data, dict):
            self._filter = FilterResistance(filter_data)
        remaining = stored.get("filter_remaining")
        if isinstance(remaining, dict):
            self._filter_remaining = {
                key: float(value)
                for key, value in remaining.items()
                if isinstance(value, (int, float))
            }

    def _data(self) -> dict[str, Any]:
        return {
            "ventilation_energy": self.ventilation_energy,
            "heating_energy": self.heating_energy,
            "year": self.year,
            "year_recovered_energy": self.year_recovered_energy,
            "year_ventilation_energy": self.year_ventilation_energy,
            "day": self.day,
            "day_recovered_energy": self.day_recovered_energy,
            "day_ventilation_energy": self.day_ventilation_energy,
            "filter": self._filter.as_dict(),
            "filter_remaining": self._filter_remaining,
        }

    def _save(self) -> None:
        """Write the totals within SAVE_DELAY.

        Store.async_delay_save starts its delay anew with every call, and the
        totals change with every poll: scheduled once, the write is not put
        off for ever.
        """
        if self._save_pending:
            return
        self._save_pending = True
        self._store.async_delay_save(self._saved_data, SAVE_DELAY)

    def _saved_data(self) -> dict[str, Any]:
        self._save_pending = False
        return self._data()

    @callback
    def async_add_listener(self, listener: Callable[[], None]) -> Callable[[], None]:
        """Call listener whenever a value of the meter may have changed."""
        self._listeners.append(listener)
        return lambda: self._listeners.remove(listener)

    def _notify(self) -> None:
        for listener in list(self._listeners):
            listener()

    @callback
    def _handle_source(self, event: Event[EventStateChangedData]) -> None:
        now = dt_util.utcnow()
        new_state = event.data["new_state"]
        if event.data["entity_id"] == self.power_entity:
            self._integrate_power(now)
            self.power = power_in_watt(new_state)
            if self._last_step is not None:
                self._last_step = (now, self.power)
            if self.heating:
                self._heating_seen = True
        if event.data["entity_id"] == self.energy_entity:
            self._read_energy(now, energy_in_kwh(new_state))
        self._notify()

    @callback
    def _handle_poll(self) -> None:
        if not self.coordinator.last_update_success:
            return
        now = dt_util.utcnow()
        if self.heating:
            self._heating_seen = True
        self._roll_year()
        self._add_recovered(now)
        self._integrate_power(now)
        self._track_filter(now)
        self._track_heater(now)
        self._notify()

    # --- Energy split --------------------------------------------------------

    def _read_energy(self, now: datetime, energy: float | None) -> None:
        """A new reading of the energy sensor: add what was drawn since the last."""
        if energy is None:
            return  # unavailable for a while: bridged by the next reading
        last = self._last_energy
        self._last_energy = (now, energy)
        if last is None:
            return
        last_time, last_energy = last
        drawn = energy - last_energy
        hours = max((now - last_time).total_seconds(), 60) / 3600
        if drawn <= 0 or drawn > MAX_UNIT_POWER / 1000 * hours:
            # A reset or replaced meter, or no consumption: nothing to add.
            return
        self._add_energy(drawn)

    def _integrate_power(self, now: datetime) -> None:
        """Without an energy sensor: add the power held since the last step."""
        if self.energy_entity or self._last_step is None:
            return
        last_time, last_power = self._last_step
        self._last_step = (now, self.power)
        elapsed = now - last_time
        if last_power is None or elapsed > max_energy_gap(
            self.coordinator.update_interval
        ):
            return
        self._add_energy(last_power * elapsed.total_seconds() / 3600 / 1000)

    def _add_energy(self, energy: float) -> None:
        """Count energy as heating if a heater may have been on meanwhile."""
        if energy <= 0:
            return
        if self._heating_seen or self.heating:
            self.heating_energy += energy
        else:
            self.ventilation_energy += energy
            self._roll_year()
            self.year_ventilation_energy += energy
            self.day_ventilation_energy += energy
        self._heating_seen = self.heating
        self._save()

    # --- Annual performance factor -------------------------------------------

    def _roll_year(self) -> None:
        """Start the totals of a new calendar year, and those of a new day."""
        now = dt_util.now()
        if now.year != self.year:
            self.year = now.year
            self.year_recovered_energy = 0.0
            self.year_ventilation_energy = 0.0
            self._save()
        if (day := now.date().isoformat()) != self.day:
            self.day = day
            self.day_recovered_energy = 0.0
            self.day_ventilation_energy = 0.0
            self._save()

    def _add_recovered(self, now: datetime) -> None:
        """Recovered heat since the last poll, counted as heat_recovery_energy."""
        if not all(key in self.coordinator.present for key in HEAT_RECOVERY_SOURCES):
            return
        energy = self._recovery.add(
            now,
            self._numbers(HEAT_RECOVERY_SOURCES),
            recovery_counts(self.coordinator.present, self.coordinator.data or {}),
            max_energy_gap(self.coordinator.update_interval),
        )
        if energy > 0:
            self.year_recovered_energy += energy
            self.day_recovered_energy += energy
            self._save()

    @property
    def annual_performance_factor(self) -> float | None:
        """Recovered heat per kWh of ventilation energy, this calendar year."""
        if self.year != dt_util.now().year:
            return None  # a new year without a poll yet
        return performance_factor(
            self.year_recovered_energy, self.year_ventilation_energy
        )

    def year_totals(self) -> dict[str, Any]:
        """The year and the two totals the factor is made of, and today's factor."""
        today = None
        if self.day == dt_util.now().date().isoformat():
            today = performance_factor(
                self.day_recovered_energy, self.day_ventilation_energy
            )
        return {
            "year": self.year,
            "recovered_energy": round(self.year_recovered_energy, 3),
            "ventilation_energy": round(self.year_ventilation_energy, 3),
            "today": today,
        }

    # --- Values ----------------------------------------------------------

    def _numbers(self, keys: tuple[str, ...]) -> list[float] | None:
        data = self.coordinator.data or {}
        numbers: list[float] = []
        for key in keys:
            value = data.get(key)
            if not isinstance(value, (int, float)) or not valid_input(key, value):
                return None
            numbers.append(float(value))
        return numbers

    @property
    def heating(self) -> bool:
        """Whether a heater may draw power besides the fans."""
        return heating_active(
            self.coordinator.present, self.coordinator.data or {}, self.power
        )

    @property
    def specific_fan_power(self) -> float | None:
        """Wh per m3 of air, None while a heater may draw power."""
        airflow = self._numbers(SPI_SOURCES)
        if self.power is None or airflow is None or self.heating:
            return None
        return specific_fan_power(self.power, *airflow)

    @property
    def coefficient_of_performance(self) -> float | None:
        """Recovered heat per W, None while the supply air is heated otherwise."""
        numbers = self._numbers(HEAT_RECOVERY_SOURCES)
        if self.power is None or numbers is None or self.heating:
            return None
        if not recovery_counts(self.coordinator.present, self.coordinator.data or {}):
            return None
        return coefficient_of_performance(heat_recovery_power(*numbers), self.power)

    # --- Filter resistance -----------------------------------------------------

    def _track_filter(self, now: datetime) -> None:
        """See filter changes and sample the power once the airflow has settled."""
        data = self.coordinator.data or {}
        changed = False
        for _key, source in FILTER_DUE:
            value = data.get(source)
            if source not in self.coordinator.present or not isinstance(
                value, (int, float)
            ):
                continue
            last = self._filter_remaining.get(source)
            if last is not None and value >= last + FILTER_RESET_DAYS:
                self._filter.reset(now.isoformat())
            if last != value:
                self._filter_remaining[source] = float(value)
                changed = True
        if self._filter.since is None:
            self._filter.reset(now.isoformat())  # learn from now on
            changed = True
        if changed:
            self._save()
        airflow = self._numbers(SPI_SOURCES)
        mean = None if airflow is None else sum(airflow) / 2
        if mean is None or mean < MIN_SPI_AIRFLOW or self.power is None or self.heating:
            self._band = None
            return
        band = airflow_band(mean)
        if self._band is None or self._band[0] != band:
            self._band = (band, now)
            return
        if now - self._band[1] < FILTER_SETTLE_TIME:
            return
        self._filter.add(band, fan_power_at_100(self.power, mean))
        self._save()

    @property
    def filter_resistance(self) -> float | None:
        """Rise of the SPI since the last filter change, in %."""
        return self._filter.value

    def filter_details(self) -> dict[str, Any]:
        """When the references were learned, the airflow band and the references."""
        return {
            "since": self._filter.since,
            "airflow_band": self._filter.band,
            "baselines": self._filter.baselines(),
        }

    # --- PTC heater check --------------------------------------------------------

    def _track_heater(self, now: datetime) -> None:
        value = (self.coordinator.data or {}).get("ptc_heater_active")
        if not isinstance(value, (int, float)):
            return  # missing from this poll: keep what was known
        if not value:
            self._heater_since = None
        elif self._heater_since is None:
            self._heater_since = now

    @property
    def heater_without_power(self) -> bool | None:
        """Whether the PTC heater has been on for a while without drawing power."""
        if self._heater_since is None:
            return False
        if dt_util.utcnow() - self._heater_since < HEATER_CHECK_DELAY:
            return False
        if self.power is None:
            return None
        return self.power <= MAX_FAN_POWER

    def diagnostics(self) -> dict[str, Any]:
        """The meter's state for the diagnostics download."""
        return {
            "power_entity": self.power_entity,
            "energy_entity": self.energy_entity,
            "power": self.power,
            "heating": self.heating,
            "heater_without_power": self.heater_without_power,
            **self._data(),
        }
