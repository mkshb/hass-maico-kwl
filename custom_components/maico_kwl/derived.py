"""Values the unit does not report, derived from the registers it does.

This module is free of Home Assistant imports so it can be unit tested on its
own. Each DerivedDef names the registers it needs; its entity is only created
when all of them are present, and ``compute`` gets their values in that order.
"""

from __future__ import annotations

import math
from collections import deque
from collections.abc import Callable, Collection, Mapping
from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import Any

# Volumetric heat capacity of air in Wh/(m3*K). The airflow is reported in m3/h,
# so P[W] = flow[m3/h] * 0.34 * dT[K].
AIR_HEAT_CAPACITY = 0.34

# Below this difference between extract and intake air the efficiency is mostly
# sensor tolerance (e.g. on mild days), so it is not reported.
MIN_EFFICIENCY_SPREAD = 5.0

# Values a computation accepts as a measurement; outside, the input counts as
# missing (e.g. a sensor fault reported as 3276.7 degC). Temperatures: the
# measuring range of the Maico documentation. Airflow: the documented 300 m3/h
# depends on the unit type, so only a sanity limit.
INPUT_RANGES: dict[str, tuple[float, float]] = {
    "temp_air_intake": (-30.0, 120.0),
    "temp_supply_air": (-30.0, 120.0),
    "temp_extract_air": (-30.0, 120.0),
    "humidity_exhaust": (0.0, 100.0),
    "airflow_supply": (0.0, 1000.0),
    "airflow_exhaust": (0.0, 1000.0),
}

# More heat recovery power than this is no measurement: 300 m3/h and 60 K give
# about 6 kW. Such a reading is not added to the recovered energy.
MAX_RECOVERY_POWER = 10000.0  # W


# Longer gaps between two readings (e.g. missed polls) are not integrated,
# since the power in between is unknown. A long scan interval widens the gap:
# two polls are always one interval apart.
MAX_ENERGY_GAP = timedelta(minutes=10)
MAX_ENERGY_GAP_INTERVALS = 2

# More than this between two readings of the unit's energy meter is no
# consumption of a residential unit (e.g. a replaced or reset meter).
MAX_UNIT_POWER = 10000.0  # W


def max_energy_gap(update_interval: timedelta | None) -> timedelta:
    """The longest time between two readings that is still integrated."""
    interval = update_interval or timedelta(0)
    return max(MAX_ENERGY_GAP, interval * MAX_ENERGY_GAP_INTERVALS)


def valid_input(key: str, value: float) -> bool:
    """Whether a register value can be used in a computation."""
    low, high = INPUT_RANGES.get(key, (-math.inf, math.inf))
    return low <= value <= high


# Magnus formula constants over water (Sonntag 1990), for -45 to 60 degC.
MAGNUS_A = 17.62
MAGNUS_B = 243.12  # degC
MAGNUS_E0 = 6.112  # hPa


def heat_recovery_power(airflow_supply: float, intake: float, supply: float) -> float:
    """Heat the exchanger adds to the supply air, in W.

    Negative while the exchanger cools the supply air (e.g. in summer), which is
    kept on purpose instead of clamping to zero.
    """
    return round(airflow_supply * AIR_HEAT_CAPACITY * (supply - intake))


def heat_recovery_efficiency(
    intake: float, supply: float, extract: float
) -> float | None:
    """Supply-side temperature efficiency of the exchanger, in %.

    The share of the difference between extract and intake air that the supply
    air gains. Close to 0 while the summer bypass is open; fan heat can push it
    slightly above 100.
    """
    spread = extract - intake
    if abs(spread) < MIN_EFFICIENCY_SPREAD:
        return None
    return round((supply - intake) / spread * 100, 1)


def airflow_imbalance(airflow_supply: float, airflow_exhaust: float) -> float:
    """Supply minus exhaust airflow, in m3/h (positive: more air goes in)."""
    return round(airflow_supply - airflow_exhaust)


def _vapour_pressure(temp: float, humidity: float) -> float:
    """Partial pressure of water vapour in hPa."""
    saturation = MAGNUS_E0 * math.exp(MAGNUS_A * temp / (MAGNUS_B + temp))
    return saturation * humidity / 100


def absolute_humidity(temp: float, humidity: float) -> float:
    """Water content of the air in g/m3, from temperature and relative humidity."""
    # 216.7 g*K/(m3*hPa) = molar mass of water / gas constant.
    return round(216.7 * _vapour_pressure(temp, humidity) / (273.15 + temp), 2)


def dew_point(temp: float, humidity: float) -> float | None:
    """Temperature at which the air would start to condense, in degC."""
    if humidity <= 0:
        return None
    gamma = math.log(_vapour_pressure(temp, humidity) / MAGNUS_E0)
    return round(MAGNUS_B * gamma / (MAGNUS_A - gamma), 1)


# Registers that, while on, mean the supply air is warmed by more than the
# exchanger: with the summer bypass open only the fan heat is left (0.5 to
# 1.5 K), the PTC heater and the ZP1 reheating register add their own heat.
RECOVERY_GATES = ("summer_bypass_open", "ptc_heater_active", "reheating_relay_active")


def recovery_counts(present: Collection[str], data: Mapping[str, object]) -> bool:
    """Whether the supply air currently gains its heat from the exchanger.

    Decides if a reading adds to the recovered energy. A gate register the unit
    does not have (or whose accessory is not in use) is ignored; one that is
    present but missing from the poll is treated as on, since it cannot be
    ruled out. Below MIN_EFFICIENCY_SPREAD between extract and intake air the
    supply air gains mostly fan heat and sensor tolerance; without an extract
    air register this check is skipped.
    """
    for key in RECOVERY_GATES:
        if key in present and data.get(key) != 0:
            return False
    if "temp_extract_air" not in present:
        return True
    readings: list[float] = []
    for key in ("temp_extract_air", "temp_air_intake"):
        value = data.get(key)
        if not isinstance(value, (int, float)) or not valid_input(key, value):
            return False
        readings.append(value)
    extract, intake = readings
    return extract - intake >= MIN_EFFICIENCY_SPREAD


class RecoveryIntegrator:
    """Heat recovered by the exchanger between readings, in kWh.

    Integrates the heat recovery power between two readings (trapezoidal
    rule). Only recovered heat counts: negative power (the exchanger cooling
    the supply air) adds nothing. Neither does heat from elsewhere: a reading
    with an open bypass, a heater on or too little spread (see
    recovery_counts) is a gap, as is a missing or impossible one.
    """

    def __init__(self) -> None:
        self._last: tuple[datetime, float] | None = None  # time, power in W

    def add(
        self,
        now: datetime,
        numbers: list[float] | None,
        counts: bool,
        max_gap: timedelta,
    ) -> float:
        """Take a reading (HEAT_RECOVERY_SOURCES); return the energy since the last."""
        if numbers is None or not counts:
            self._last = None  # a gap: start over with the next reading
            return 0.0
        power = max(0.0, heat_recovery_power(*numbers))
        if power > MAX_RECOVERY_POWER:
            self._last = None  # no measurement: a gap, as for a missing one
            return 0.0
        energy = 0.0
        if self._last is not None:
            last_time, last_power = self._last
            elapsed = now - last_time
            if elapsed <= max_gap:
                hours = elapsed.total_seconds() / 3600
                energy = (last_power + power) / 2 * hours / 1000
        self._last = (now, power)
        return energy


# Before this much ventilation energy (a meter's resolution) there is no
# factor yet.
MIN_FACTOR_ENERGY = 0.001  # kWh


def performance_factor(recovered: float, ventilation: float) -> float | None:
    """Recovered heat per kWh the fans drew."""
    if ventilation < MIN_FACTOR_ENERGY:
        return None
    return round(recovered / ventilation, 1)


# Registers that, while on, mean a heater on the unit draws power: the
# measured power is then no longer the fans' alone.
HEATING_GATES = ("ptc_heater_active", "reheating_relay_active")

# More power than the fans of a residential unit draw: a heater must be on,
# even if no register says so (e.g. a PTC heater the unit does not report, or
# another load on the same circuit).
MAX_FAN_POWER = 300.0  # W

# Below this mean airflow the fans hardly move air, and the specific fan power
# would grow without bound.
MIN_SPI_AIRFLOW = 20.0  # m3/h

# Below this power draw a COP is mostly the meter's resolution.
MIN_COP_POWER = 5.0  # W


def heating_active(
    present: Collection[str], data: Mapping[str, object], power: float | None
) -> bool:
    """Whether a heater may be drawing power besides the fans.

    A gate register the unit does not have (or whose accessory is not in use)
    is ignored; one that is present but missing from the poll is treated as
    on, as in recovery_counts. Without a register, a power draw no fan can
    reach counts as heating.
    """
    for key in HEATING_GATES:
        if key in present and data.get(key) != 0:
            return True
    return power is not None and power > MAX_FAN_POWER


def specific_fan_power(
    power: float, airflow_supply: float, airflow_exhaust: float
) -> float | None:
    """Electrical energy per cubic metre of air moved, in Wh/m3.

    The meter measures both fans, so the airflow is the mean of supply and
    exhaust air.
    """
    airflow = (airflow_supply + airflow_exhaust) / 2
    if airflow < MIN_SPI_AIRFLOW:
        return None
    return power / airflow


def coefficient_of_performance(heat_power: float, power: float) -> float | None:
    """Recovered heat per watt of electrical power."""
    if power < MIN_COP_POWER:
        return None
    return round(heat_power / power, 1)


# The PTC heater must be on this long before missing power counts as a
# problem: the meter may report only every few minutes.
HEATER_CHECK_DELAY = timedelta(minutes=5)

# A filter change: the remaining days of a filter jump up by at least this.
FILTER_RESET_DAYS = 7
# The airflow must stay in one band this long before the power is sampled:
# the fans settle and the meter catches up.
FILTER_SETTLE_TIME = timedelta(minutes=5)
# Width of the airflow bands with a reference of their own, in m3/h.
FILTER_BAND = 25
# Samples per band that make its reference (with polls every 30 s about
# 15 minutes in that band), and the latest ones compared with it.
FILTER_BASELINE_SAMPLES = 30
FILTER_RECENT_SAMPLES = 30
FILTER_MIN_RECENT = 10


def fan_power_at_100(power: float, airflow: float) -> float:
    """The fans' power scaled to 100 m3/h by the fan laws, in W.

    The pressure drop of the ducts and filters grows with the square of the
    airflow, the power with its cube. Scaled to one airflow, the power only
    changes when the resistance changes, e.g. when a filter clogs.
    """
    return power / (airflow / 100) ** 3


def airflow_band(airflow: float) -> str:
    """The band of FILTER_BAND m3/h the airflow is in, e.g. "125-150"."""
    low = int(airflow // FILTER_BAND) * FILTER_BAND
    return f"{low}-{low + FILTER_BAND}"


class FilterResistance:
    """How much more power the fans need than after the last filter change.

    The fans hold the airflow, so a filter that clogs makes them draw more
    power for the same air. The power is scaled to 100 m3/h (see
    fan_power_at_100); per airflow band, the first samples after a filter
    change are the reference, and the mean of the latest samples in that band
    is compared with it, in %.
    """

    def __init__(self, stored: Mapping[str, Any] | None = None) -> None:
        stored = stored or {}
        since = stored.get("since")
        self.since: str | None = since if isinstance(since, str) else None
        # Per band: [sum, count] of the reference samples.
        self._baselines: dict[str, list[float]] = {}
        for band, pair in (stored.get("baselines") or {}).items():
            if (
                isinstance(pair, list)
                and len(pair) == 2
                and all(isinstance(x, (int, float)) for x in pair)
            ):
                self._baselines[band] = [float(pair[0]), float(pair[1])]
        self._recent: dict[str, deque[float]] = {}
        value = stored.get("value")
        self.value: float | None = value if isinstance(value, (int, float)) else None
        band = stored.get("band")
        self.band: str | None = band if isinstance(band, str) else None

    def reset(self, since: str) -> None:
        """A new filter: learn the references anew."""
        self.since = since
        self._baselines.clear()
        self._recent.clear()
        self.value = None
        self.band = None

    def add(self, band: str, power: float) -> None:
        """A sample of the scaled fan power in a settled airflow band."""
        pair = self._baselines.setdefault(band, [0.0, 0.0])
        if pair[1] < FILTER_BASELINE_SAMPLES:
            pair[0] += power
            pair[1] += 1
        recent = self._recent.setdefault(band, deque(maxlen=FILTER_RECENT_SAMPLES))
        recent.append(power)
        total, count = pair
        if count < FILTER_BASELINE_SAMPLES or len(recent) < FILTER_MIN_RECENT:
            return
        baseline = total / count
        if baseline <= 0:
            return
        current = sum(recent) / len(recent)
        self.value = round((current / baseline - 1) * 100, 1)
        self.band = band

    def baselines(self) -> dict[str, float]:
        """The finished reference per band, in W at 100 m3/h."""
        return {
            band: round(total / count, 2)
            for band, (total, count) in self._baselines.items()
            if count >= FILTER_BASELINE_SAMPLES
        }

    def as_dict(self) -> dict[str, Any]:
        return {
            "since": self.since,
            "baselines": {band: list(pair) for band, pair in self._baselines.items()},
            "value": self.value,
            "band": self.band,
        }


@dataclass(frozen=True)
class DerivedDef:
    """A sensor computed from one or more registers."""

    key: str
    sources: tuple[str, ...]
    compute: Callable[..., float | None]
    unit: str | None = None
    device_class: str | None = None
    state_class: str | None = "measurement"
    precision: int | None = None
    entity_category: str | None = None


HEAT_RECOVERY_SOURCES = ("airflow_supply", "temp_air_intake", "temp_supply_air")

DERIVED_SENSORS: list[DerivedDef] = [
    DerivedDef(
        "heat_recovery_power",
        HEAT_RECOVERY_SOURCES,
        heat_recovery_power,
        unit="W",
        device_class="power",
        precision=0,
    ),
    DerivedDef(
        "heat_recovery_efficiency",
        ("temp_air_intake", "temp_supply_air", "temp_extract_air"),
        heat_recovery_efficiency,
        unit="%",
        precision=0,
    ),
    DerivedDef(
        "airflow_imbalance",
        ("airflow_supply", "airflow_exhaust"),
        airflow_imbalance,
        unit="m³/h",
        device_class="volume_flow_rate",
        precision=0,
        entity_category="diagnostic",
    ),
    # humidity_exhaust (750) is the humidity of the extract air ("Abluft").
    DerivedDef(
        "absolute_humidity_extract",
        ("temp_extract_air", "humidity_exhaust"),
        absolute_humidity,
        unit="g/m³",
        device_class="absolute_humidity",
        precision=1,
    ),
    DerivedDef(
        "dew_point_extract",
        ("temp_extract_air", "humidity_exhaust"),
        dew_point,
        unit="°C",
        device_class="temperature",
        precision=1,
    ),
]

# "Filter change due" binary sensors: (entity key, remaining-days register).
# The unit counts the days down to 0; its filter bits in the notice code stay
# off on some units, so these follow the remaining days instead.
FILTER_DUE: list[tuple[str, str]] = [
    ("filter_due_device", "filter_remaining_device"),
    ("filter_due_outdoor", "filter_remaining_outdoor"),
    ("filter_due_room", "filter_remaining_room"),
]
