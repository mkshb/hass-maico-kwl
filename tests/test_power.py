"""Tests for the unit's own power meter (power.py) and the values it adds."""

from __future__ import annotations

from datetime import datetime, timedelta

import pytest
from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util

from custom_components.maico_kwl import derived
from custom_components.maico_kwl.const import (
    CONF_ENERGY_SOURCE_ENTITY,
    CONF_POWER_SOURCE_ENTITY,
    DOMAIN,
)

from .conftest import FakeDevice
from .helpers import entity_id, setup_entry

POWER = "sensor.kwl_power"
ENERGY = "sensor.kwl_energy"
WATT = {"unit_of_measurement": "W", "device_class": "power"}
KWH = {"unit_of_measurement": "kWh", "device_class": "energy"}
BOTH = {CONF_POWER_SOURCE_ENTITY: POWER, CONF_ENERGY_SOURCE_ENTITY: ENERGY}

# The simulated unit: 150 m3/h supply, 148 m3/h exhaust, intake -5.0 degC,
# supply 18.0 degC: 150 * 0.34 * 23 = 1173 W recovered.
HEAT = 1173
MEAN_AIRFLOW = (150 + 148) / 2


async def _setup(hass: HomeAssistant, entry, options: dict | None = None) -> None:
    entry.add_to_hass(hass)
    if options is None:
        options = {CONF_POWER_SOURCE_ENTITY: POWER}
    hass.config_entries.async_update_entry(entry, options=options)
    await setup_entry(hass, entry)


async def _refresh(hass: HomeAssistant, entry) -> None:
    await entry.runtime_data.coordinator.async_refresh()
    await hass.async_block_till_done()


def _state(hass: HomeAssistant, entry, key: str, platform: str = "sensor"):
    return hass.states.get(entity_id(hass, entry, platform, key))


# --- Computations ------------------------------------------------------------


def test_specific_fan_power() -> None:
    assert derived.specific_fan_power(40, 150, 130) == pytest.approx(40 / 140, abs=0.001)
    assert derived.specific_fan_power(40, 10, 20) is None  # fans hardly move air


def test_coefficient_of_performance() -> None:
    assert derived.coefficient_of_performance(1000, 40) == 25.0
    assert derived.coefficient_of_performance(1000, 2) is None  # meter resolution


def test_performance_factor() -> None:
    assert derived.performance_factor(14.2, 0.74) == 19.2
    assert derived.performance_factor(1.0, 0.0) is None


@pytest.mark.parametrize(
    ("present", "data", "power", "heating"),
    [
        ({"ptc_heater_active"}, {"ptc_heater_active": 0}, 40.0, False),
        ({"ptc_heater_active"}, {"ptc_heater_active": 1}, 40.0, True),
        ({"ptc_heater_active"}, {}, 40.0, True),  # missing from the poll
        (set(), {"ptc_heater_active": 1}, 40.0, False),  # accessory not in use
        ({"reheating_relay_active"}, {"reheating_relay_active": 1}, 40.0, True),
        (set(), {}, 450.0, True),  # no fan draws that much
        (set(), {}, None, False),
    ],
)
def test_heating_active(present, data, power, heating) -> None:
    assert derived.heating_active(present, data, power) is heating


# --- Entities ------------------------------------------------------------------


async def test_no_meter_no_entities(
    hass: HomeAssistant, device: FakeDevice, config_entry
) -> None:
    await setup_entry(hass, config_entry)
    assert config_entry.runtime_data.meter is None
    ent_reg = er.async_get(hass)
    for key in ("specific_fan_power", "coefficient_of_performance"):
        assert (
            ent_reg.async_get_entity_id("sensor", DOMAIN, f"{config_entry.entry_id}_{key}")
            is None
        )


async def test_spi_and_cop(hass: HomeAssistant, device: FakeDevice, config_entry) -> None:
    hass.states.async_set(POWER, "38", WATT)
    await _setup(hass, config_entry)

    spi = _state(hass, config_entry, "specific_fan_power")
    assert float(spi.state) == pytest.approx(38 / MEAN_AIRFLOW, abs=0.001)
    assert spi.attributes["unit_of_measurement"] == "Wh/m³"
    assert spi.attributes["power_entity"] == POWER
    assert spi.attributes["heating"] is False
    cop = _state(hass, config_entry, "coefficient_of_performance")
    assert float(cop.state) == round(HEAT / 38, 1)

    # A new power reading updates both at once, without a poll.
    hass.states.async_set(POWER, "0.05", {**WATT, "unit_of_measurement": "kW"})
    await hass.async_block_till_done()
    spi = _state(hass, config_entry, "specific_fan_power")
    assert float(spi.state) == pytest.approx(50 / MEAN_AIRFLOW, abs=0.001)
    cop = _state(hass, config_entry, "coefficient_of_performance")
    assert float(cop.state) == round(HEAT / 50, 1)


async def test_paused_while_heating(
    hass: HomeAssistant, device: FakeDevice, config_entry
) -> None:
    """The PTC heater draws power too: neither value would be the fans' own."""
    hass.states.async_set(POWER, "1150", WATT)
    device.registers[803] = 1
    await _setup(hass, config_entry)

    spi = _state(hass, config_entry, "specific_fan_power")
    assert spi.state == STATE_UNKNOWN
    assert spi.attributes["heating"] is True
    assert _state(hass, config_entry, "coefficient_of_performance").state == STATE_UNKNOWN

    # Heater off again, the meter falls back to the fans.
    device.registers[803] = 0
    hass.states.async_set(POWER, "40", WATT)
    await _refresh(hass, config_entry)
    assert float(_state(hass, config_entry, "specific_fan_power").state) > 0


async def test_paused_above_fan_power(
    hass: HomeAssistant, device: FakeDevice, config_entry
) -> None:
    """More than any fan draws: something else heats, even without a register."""
    hass.states.async_set(POWER, "900", WATT)
    await _setup(hass, config_entry)
    spi = _state(hass, config_entry, "specific_fan_power")
    assert spi.state == STATE_UNKNOWN
    assert spi.attributes["heating"] is True


async def test_cop_needs_recovery(
    hass: HomeAssistant, device: FakeDevice, config_entry
) -> None:
    """With the bypass open the exchanger recovers nothing to rate."""
    hass.states.async_set(POWER, "38", WATT)
    device.registers[802] = 1
    await _setup(hass, config_entry)
    assert _state(hass, config_entry, "coefficient_of_performance").state == STATE_UNKNOWN
    assert float(_state(hass, config_entry, "specific_fan_power").state) > 0


async def test_unavailable_without_power(
    hass: HomeAssistant, device: FakeDevice, config_entry
) -> None:
    await _setup(hass, config_entry)  # the meter entity does not exist yet
    assert _state(hass, config_entry, "specific_fan_power").state == STATE_UNAVAILABLE

    hass.states.async_set(POWER, "38", WATT)
    await hass.async_block_till_done()
    assert _state(hass, config_entry, "specific_fan_power").state != STATE_UNAVAILABLE

    hass.states.async_set(POWER, STATE_UNAVAILABLE, WATT)
    await hass.async_block_till_done()
    assert _state(hass, config_entry, "specific_fan_power").state == STATE_UNAVAILABLE


async def test_energy_only_has_no_power_values(
    hass: HomeAssistant, device: FakeDevice, config_entry
) -> None:
    hass.states.async_set(ENERGY, "10", KWH)
    await _setup(hass, config_entry, {CONF_ENERGY_SOURCE_ENTITY: ENERGY})
    assert config_entry.runtime_data.meter is not None
    ent_reg = er.async_get(hass)
    assert (
        ent_reg.async_get_entity_id(
            "sensor", DOMAIN, f"{config_entry.entry_id}_specific_fan_power"
        )
        is None
    )


async def test_unload_stops_following_the_meter(
    hass: HomeAssistant, device: FakeDevice, config_entry
) -> None:
    hass.states.async_set(POWER, "38", WATT)
    await _setup(hass, config_entry)
    meter = config_entry.runtime_data.meter
    assert await hass.config_entries.async_unload(config_entry.entry_id)
    hass.states.async_set(POWER, "45", WATT)
    await hass.async_block_till_done()
    assert meter.power == 38


async def test_diagnostics_show_the_meter(
    hass: HomeAssistant, device: FakeDevice, config_entry
) -> None:
    from custom_components.maico_kwl.diagnostics import (
        async_get_config_entry_diagnostics,
    )

    hass.states.async_set(POWER, "38", WATT)
    await _setup(hass, config_entry)
    diag = await async_get_config_entry_diagnostics(hass, config_entry)
    assert diag["meter"]["power_entity"] == POWER
    assert diag["meter"]["power"] == 38
    assert diag["meter"]["heating"] is False


# --- Energy split ------------------------------------------------------------


def _energy(hass: HomeAssistant, entry, key: str) -> float:
    return float(_state(hass, entry, key).state)


async def _reading(hass: HomeAssistant, freezer, entity: str, value: str, attrs) -> None:
    freezer.tick(timedelta(minutes=5))
    hass.states.async_set(entity, value, attrs)
    await hass.async_block_till_done()


async def test_energy_split(
    hass: HomeAssistant, device: FakeDevice, config_entry, freezer
) -> None:
    """What the meter counts goes to heating while a heater may have been on."""
    hass.states.async_set(POWER, "38", WATT)
    hass.states.async_set(ENERGY, "10.0", KWH)
    await _setup(hass, config_entry, BOTH)
    state = _state(hass, config_entry, "ventilation_energy")
    assert state.state == "0.0"
    assert state.attributes["state_class"] == "total_increasing"
    assert state.attributes["unit_of_measurement"] == "kWh"

    await _reading(hass, freezer, ENERGY, "10.01", KWH)
    assert _energy(hass, config_entry, "ventilation_energy") == pytest.approx(0.01)

    device.registers[803] = 1  # PTC heater on
    await _refresh(hass, config_entry)
    await _reading(hass, freezer, ENERGY, "10.11", KWH)
    assert _energy(hass, config_entry, "heating_energy") == pytest.approx(0.1)

    # Off again: the interval it was still on in counts as heating too.
    device.registers[803] = 0
    await _refresh(hass, config_entry)
    await _reading(hass, freezer, ENERGY, "10.12", KWH)
    assert _energy(hass, config_entry, "heating_energy") == pytest.approx(0.11)
    await _reading(hass, freezer, ENERGY, "10.13", KWH)
    assert _energy(hass, config_entry, "ventilation_energy") == pytest.approx(0.02)


async def test_energy_skips_resets_and_jumps(
    hass: HomeAssistant, device: FakeDevice, config_entry, freezer
) -> None:
    hass.states.async_set(ENERGY, "10.0", KWH)
    await _setup(hass, config_entry, {CONF_ENERGY_SOURCE_ENTITY: ENERGY})

    await _reading(hass, freezer, ENERGY, "0.5", KWH)  # meter reset
    await _reading(hass, freezer, ENERGY, STATE_UNAVAILABLE, KWH)
    await _reading(hass, freezer, ENERGY, "0.51", KWH)  # bridged
    assert _energy(hass, config_entry, "ventilation_energy") == pytest.approx(0.01)

    await _reading(hass, freezer, ENERGY, "100.51", KWH)  # 100 kWh in 5 min
    assert _energy(hass, config_entry, "ventilation_energy") == pytest.approx(0.01)

    await _reading(hass, freezer, ENERGY, "100520", {**KWH, "unit_of_measurement": "Wh"})
    assert _energy(hass, config_entry, "ventilation_energy") == pytest.approx(0.02)


async def test_energy_from_power_alone(
    hass: HomeAssistant, device: FakeDevice, config_entry, freezer
) -> None:
    """Without an energy sensor the power is held between readings and polls."""
    hass.states.async_set(POWER, "40", WATT)
    await _setup(hass, config_entry)
    for _ in range(6):  # 40 W for 30 min, the meter reports no change
        freezer.tick(timedelta(minutes=5))
        await _refresh(hass, config_entry)
    assert _energy(hass, config_entry, "ventilation_energy") == pytest.approx(0.02)

    hass.states.async_set(POWER, "1200", WATT)  # a heater starts
    await hass.async_block_till_done()
    freezer.tick(timedelta(minutes=30))  # longer than the maximum gap
    await _refresh(hass, config_entry)
    assert _energy(hass, config_entry, "heating_energy") == 0.0
    freezer.tick(timedelta(minutes=5))
    await _refresh(hass, config_entry)
    assert _energy(hass, config_entry, "heating_energy") == pytest.approx(0.1)


async def test_energy_totals_are_stored(
    hass: HomeAssistant, device: FakeDevice, config_entry, freezer, hass_storage
) -> None:
    hass.states.async_set(ENERGY, "10.0", KWH)
    await _setup(hass, config_entry, {CONF_ENERGY_SOURCE_ENTITY: ENERGY})
    await _reading(hass, freezer, ENERGY, "10.5", KWH)

    key = f"{DOMAIN}.{config_entry.entry_id}.meter"
    assert await hass.config_entries.async_reload(config_entry.entry_id)
    await hass.async_block_till_done()
    assert hass_storage[key]["data"]["ventilation_energy"] == pytest.approx(0.5)
    assert _energy(hass, config_entry, "ventilation_energy") == pytest.approx(0.5)

    assert await hass.config_entries.async_remove(config_entry.entry_id)
    await hass.async_block_till_done()
    assert key not in hass_storage


# --- Annual performance factor -------------------------------------------------


async def test_annual_performance_factor(
    hass: HomeAssistant, device: FakeDevice, config_entry, freezer
) -> None:
    """Recovered heat over ventilation energy, from the start of the year."""
    year = dt_util.now().year
    freezer.move_to(
        dt_util.as_utc(datetime(year, 12, 31, 22, 0, tzinfo=dt_util.get_default_time_zone()))
    )
    hass.states.async_set(ENERGY, "10.0", KWH)
    await _setup(hass, config_entry, BOTH)
    factor = _state(hass, config_entry, "annual_performance_factor")
    assert factor.state == STATE_UNKNOWN  # no ventilation energy yet

    freezer.tick(timedelta(minutes=5))
    await _refresh(hass, config_entry)  # 1173 W for 5 min recovered
    await _reading(hass, freezer, ENERGY, "10.01", KWH)
    factor = _state(hass, config_entry, "annual_performance_factor")
    assert float(factor.state) == round(HEAT / 12 / 1000 / 0.01, 1)
    assert factor.attributes["year"] == year
    assert factor.attributes["ventilation_energy"] == pytest.approx(0.01)
    assert factor.attributes["recovered_energy"] == pytest.approx(HEAT / 12 / 1000, abs=0.001)
    # Today's factor covers the same intervals (here: all of them).
    assert factor.attributes["today"] == float(factor.state)

    # Heating energy does not count, neither does heat while the heater is on.
    device.registers[803] = 1
    await _refresh(hass, config_entry)
    await _reading(hass, freezer, ENERGY, "10.5", KWH)
    await _refresh(hass, config_entry)
    assert _state(hass, config_entry, "annual_performance_factor").attributes[
        "ventilation_energy"
    ] == pytest.approx(0.01)

    # New year, new totals; the energy sensors keep counting.
    device.registers[803] = 0
    freezer.tick(timedelta(hours=3))
    await _refresh(hass, config_entry)
    factor = _state(hass, config_entry, "annual_performance_factor")
    assert factor.state == STATE_UNKNOWN
    assert factor.attributes["year"] == year + 1
    assert factor.attributes["recovered_energy"] == 0.0
    assert factor.attributes["today"] is None  # a new day as well
    assert _energy(hass, config_entry, "heating_energy") == pytest.approx(0.49)


async def test_today_factor_starts_each_day(
    hass: HomeAssistant, device: FakeDevice, config_entry, freezer
) -> None:
    """The year goes on at midnight, today's totals start again."""
    year = dt_util.now().year
    freezer.move_to(
        dt_util.as_utc(datetime(year, 6, 1, 23, 50, tzinfo=dt_util.get_default_time_zone()))
    )
    hass.states.async_set(ENERGY, "10.0", KWH)
    await _setup(hass, config_entry, BOTH)
    freezer.tick(timedelta(minutes=5))
    await _refresh(hass, config_entry)
    await _reading(hass, freezer, ENERGY, "10.01", KWH)  # 00:00 next day
    factor = _state(hass, config_entry, "annual_performance_factor")
    assert factor.attributes["today"] == 0.0  # no heat counted today yet
    assert float(factor.state) > 0

    freezer.tick(timedelta(minutes=5))
    await _refresh(hass, config_entry)
    await _reading(hass, freezer, ENERGY, "10.02", KWH)
    factor = _state(hass, config_entry, "annual_performance_factor")
    # The poll at 00:05 adds the heat since 23:55 to the new day.
    assert factor.attributes["today"] == pytest.approx(
        round(HEAT * 10 / 60 / 1000 / 0.02, 1), abs=0.1
    )


async def test_year_totals_are_stored(
    hass: HomeAssistant, device: FakeDevice, config_entry, freezer, hass_storage
) -> None:
    hass.states.async_set(ENERGY, "10.0", KWH)
    await _setup(hass, config_entry, BOTH)
    freezer.tick(timedelta(minutes=5))
    await _refresh(hass, config_entry)
    await _reading(hass, freezer, ENERGY, "10.01", KWH)
    before = _state(hass, config_entry, "annual_performance_factor").state

    assert await hass.config_entries.async_reload(config_entry.entry_id)
    await hass.async_block_till_done()
    assert _state(hass, config_entry, "annual_performance_factor").state == before


# --- Filter resistance ---------------------------------------------------------


def test_fan_power_scaled_to_one_airflow() -> None:
    """Fan laws: twice the air takes eight times the power, same resistance."""
    assert derived.fan_power_at_100(40, 200) == derived.fan_power_at_100(5, 100)
    assert derived.airflow_band(149) == "125-150"
    assert derived.airflow_band(150) == "150-175"


def test_filter_resistance_compares_with_the_reference() -> None:
    tracker = derived.FilterResistance()
    tracker.reset("2026-12-03T10:00:00+00:00")
    for _ in range(derived.FILTER_BASELINE_SAMPLES):
        tracker.add("125-150", 12.0)
    assert tracker.value == 0.0
    assert tracker.baselines() == {"125-150": 12.0}
    for _ in range(derived.FILTER_RECENT_SAMPLES):
        tracker.add("125-150", 13.2)
    assert tracker.value == 10.0
    assert tracker.band == "125-150"

    tracker.add("100-125", 11.0)  # no reference for this band yet
    assert tracker.band == "125-150"

    restored = derived.FilterResistance(tracker.as_dict())
    assert restored.value == 10.0
    assert restored.baselines() == {"125-150": 12.0}
    restored.reset("2027-01-01T00:00:00+00:00")
    assert restored.value is None
    assert restored.baselines() == {}


async def _polls(hass: HomeAssistant, entry, freezer, count: int) -> None:
    for _ in range(count):
        freezer.tick(timedelta(seconds=30))
        await _refresh(hass, entry)


async def test_filter_resistance(
    hass: HomeAssistant, device: FakeDevice, config_entry, freezer
) -> None:
    hass.states.async_set(POWER, "40", WATT)
    await _setup(hass, config_entry)
    sensor = _state(hass, config_entry, "filter_resistance")
    assert sensor.state == STATE_UNKNOWN
    assert sensor.attributes["unit_of_measurement"] == "%"
    assert sensor.attributes["since"] is not None

    # The airflow settles for 5 minutes, then 30 samples make the reference.
    await _polls(hass, config_entry, freezer, 10 + derived.FILTER_BASELINE_SAMPLES)
    sensor = _state(hass, config_entry, "filter_resistance")
    assert float(sensor.state) == 0.0
    assert sensor.attributes["airflow_band"] == "125-150"
    assert sensor.attributes["baselines"] == {
        "125-150": pytest.approx(40 / (MEAN_AIRFLOW / 100) ** 3, abs=0.01)
    }

    # Within the band the airflow may vary: the power is scaled to it.
    device.registers[653] = 140
    device.registers[654] = 138
    hass.states.async_set(POWER, str(40 * (139 / MEAN_AIRFLOW) ** 3), WATT)
    await _polls(hass, config_entry, freezer, derived.FILTER_RECENT_SAMPLES)
    assert float(_state(hass, config_entry, "filter_resistance").state) == 0.0
    device.registers[653] = 150
    device.registers[654] = 148
    hass.states.async_set(POWER, "40", WATT)

    hass.states.async_set(POWER, "44", WATT)  # the filter clogs: 10 % more
    await _polls(hass, config_entry, freezer, derived.FILTER_RECENT_SAMPLES)
    assert float(_state(hass, config_entry, "filter_resistance").state) == 10.0

    # No samples while a heater is on.
    device.registers[803] = 1
    hass.states.async_set(POWER, "1200", WATT)
    await _polls(hass, config_entry, freezer, 20)
    assert float(_state(hass, config_entry, "filter_resistance").state) == 10.0

    # A new filter: the remaining days jump up, the reference starts over.
    device.registers[803] = 0
    device.registers[655] = 365
    await _refresh(hass, config_entry)
    sensor = _state(hass, config_entry, "filter_resistance")
    assert sensor.state == STATE_UNKNOWN
    assert sensor.attributes["baselines"] == {}


async def test_filter_resistance_waits_for_a_settled_airflow(
    hass: HomeAssistant, device: FakeDevice, config_entry, freezer
) -> None:
    hass.states.async_set(POWER, "40", WATT)
    await _setup(hass, config_entry)
    for airflow in (110, 160) * 10:  # another band every 2.5 minutes
        device.registers[653] = device.registers[654] = airflow
        await _polls(hass, config_entry, freezer, 5)
    meter = config_entry.runtime_data.meter
    assert meter.filter_details()["baselines"] == {}
    assert meter._filter._baselines == {}


# --- PTC heater check ----------------------------------------------------------


async def test_heater_without_power(
    hass: HomeAssistant, device: FakeDevice, config_entry, freezer
) -> None:
    hass.states.async_set(POWER, "40", WATT)
    await _setup(hass, config_entry)
    check = entity_id(hass, config_entry, "binary_sensor", "ptc_heater_no_power")
    assert hass.states.get(check).state == "off"
    assert hass.states.get(check).attributes["device_class"] == "problem"

    device.registers[803] = 1  # on, but the meter sees only the fans
    await _polls(hass, config_entry, freezer, 9)
    assert hass.states.get(check).state == "off"  # not yet 5 minutes
    await _polls(hass, config_entry, freezer, 2)
    assert hass.states.get(check).state == "on"

    hass.states.async_set(POWER, "1150", WATT)  # it draws power after all
    await hass.async_block_till_done()
    assert hass.states.get(check).state == "off"

    hass.states.async_set(POWER, STATE_UNAVAILABLE, WATT)
    await _polls(hass, config_entry, freezer, 1)
    assert hass.states.get(check).state == STATE_UNKNOWN

    device.registers[803] = 0
    await _polls(hass, config_entry, freezer, 1)
    assert hass.states.get(check).state == "off"


async def test_no_heater_check_without_power(
    hass: HomeAssistant, device: FakeDevice, config_entry
) -> None:
    hass.states.async_set(ENERGY, "10", KWH)
    await _setup(hass, config_entry, {CONF_ENERGY_SOURCE_ENTITY: ENERGY})
    assert (
        er.async_get(hass).async_get_entity_id(
            "binary_sensor", DOMAIN, f"{config_entry.entry_id}_ptc_heater_no_power"
        )
        is None
    )


async def test_totals_are_written_while_polls_go_on(
    hass: HomeAssistant, device: FakeDevice, config_entry, freezer, hass_storage
) -> None:
    """Every poll changes the totals; the write must not wait for a pause."""
    from pytest_homeassistant_custom_component.common import async_fire_time_changed

    from custom_components.maico_kwl.power import SAVE_DELAY

    hass.states.async_set(POWER, "40", WATT)
    await _setup(hass, config_entry)
    key = f"{DOMAIN}.{config_entry.entry_id}.meter"
    for _ in range(SAVE_DELAY // 30 + 2):  # polls every 30 s, each adds energy
        freezer.tick(timedelta(seconds=30))
        async_fire_time_changed(hass)
        await _refresh(hass, config_entry)
    assert hass_storage[key]["data"]["ventilation_energy"] > 0
