"""The unit's own power meter and the values it adds.

The user picks the power (and optionally the energy) sensor of a meter that
measures this unit alone, heaters on the same circuit included. Together with
the polled registers that gives the specific fan power (SPI) and the
coefficient of performance (COP) of the heat recovery.
"""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN, UnitOfPower
from homeassistant.core import (
    Event,
    EventStateChangedData,
    HomeAssistant,
    State,
    callback,
)
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.util.unit_conversion import PowerConverter

from .coordinator import MaicoCoordinator
from .derived import (
    HEAT_RECOVERY_SOURCES,
    coefficient_of_performance,
    heat_recovery_power,
    heating_active,
    recovery_counts,
    specific_fan_power,
    valid_input,
)

SPI_SOURCES = ("airflow_supply", "airflow_exhaust")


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


class PowerMeter:
    """Follows the meter's entities and the polls of the unit."""

    def __init__(
        self,
        hass: HomeAssistant,
        coordinator: MaicoCoordinator,
        power_entity: str | None,
        energy_entity: str | None,
    ) -> None:
        self._hass = hass
        self.coordinator = coordinator
        self.power_entity = power_entity
        self.energy_entity = energy_entity
        # Latest power draw in W, None while the meter gives none.
        self.power: float | None = None
        self._listeners: list[Callable[[], None]] = []
        self._unsubscribe: list[Callable[[], None]] = []

    async def async_start(self) -> None:
        """Read the current values and follow the meter and the polls."""
        if self.power_entity:
            self.power = power_in_watt(self._hass.states.get(self.power_entity))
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
        """Stop, on unload of the entry."""
        self.stop()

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
        if event.data["entity_id"] == self.power_entity:
            self.power = power_in_watt(event.data["new_state"])
        self._notify()

    @callback
    def _handle_poll(self) -> None:
        if not self.coordinator.last_update_success:
            return
        self._notify()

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

    def diagnostics(self) -> dict[str, Any]:
        """The meter's state for the diagnostics download."""
        return {
            "power_entity": self.power_entity,
            "energy_entity": self.energy_entity,
            "power": self.power,
            "heating": self.heating,
        }
