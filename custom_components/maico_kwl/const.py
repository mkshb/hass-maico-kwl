"""Constants for the Maico KWL integration."""

from __future__ import annotations

from datetime import timedelta
from typing import TypedDict

DOMAIN = "maico_kwl"

CONF_HOST = "host"
CONF_PORT = "port"
CONF_SLAVE = "slave"
CONF_SCAN_INTERVAL = "scan_interval"
# Least time between two writes to the unit, in seconds (option).
CONF_WRITE_GAP = "write_gap"

# Limits of the airflow setpoints (options): the unit's model, a key of
# AIRFLOW_LIMITS in register_defs.py, and limits that replace those of the model.
CONF_AIRFLOW_MODEL = "airflow_model"
CONF_AIRFLOW_MIN = "airflow_min"
CONF_AIRFLOW_MAX = "airflow_max"
# Highest limit the options accept, in m³/h.
MAX_AIRFLOW = 1000

# Result of the last discovery, stored in the entry data (see discovery.py).
CONF_DISCOVERY = "discovery"

# Accessories the user marked as fitted (option). Only stored while it differs
# from the detected ones, so a later rediscovery still applies otherwise.
CONF_ACCESSORIES = "accessories"
# The accessories offered when that choice was made: the choice only covers
# these, detection decides on the ones that came later.
CONF_ACCESSORIES_OFFERED = "accessories_offered"

# Optional source entities whose value is fed cyclically into a write-only
# "bus" input register.
CONF_ROOM_TEMP_SOURCE_ENTITY = "room_temp_source_entity"
CONF_HUMIDITY_SOURCE_ENTITY = "humidity_source_entity"
CONF_AIR_QUALITY_SOURCE_ENTITY = "air_quality_source_entity"

# (register key, option key, entity-selector device_class filter or None).
BUS_FEEDS: list[tuple[str, str, str | None]] = [
    ("room_temp_bus", CONF_ROOM_TEMP_SOURCE_ENTITY, "temperature"),
    ("humidity_bus", CONF_HUMIDITY_SOURCE_ENTITY, "humidity"),
    ("air_quality_bus", CONF_AIR_QUALITY_SOURCE_ENTITY, None),
]

# Optional entities of a meter that measures the unit's own power draw
# (option). The power gives the specific fan power and the COP, the energy
# the split into ventilation and heating energy.
CONF_POWER_SOURCE_ENTITY = "power_source_entity"
CONF_ENERGY_SOURCE_ENTITY = "energy_source_entity"

# (option key, entity-selector device_class filter).
METER_SOURCES: list[tuple[str, str]] = [
    (CONF_POWER_SOURCE_ENTITY, "power"),
    (CONF_ENERGY_SOURCE_ENTITY, "energy"),
]

# A bus input value is valid on the unit for 10 minutes; without a new one it
# falls back to its internal sensor. Rewrite well within that, and after a
# failed write retry every minute until one succeeds: the retries at 9 and 10
# minutes still come before the value expires.
BUS_VALUE_VALID = timedelta(minutes=10)
BUS_REWRITE_INTERVAL = timedelta(minutes=8)
BUS_RETRY_INTERVAL = timedelta(minutes=1)

# Fired on bus input activity, shown in the device's logbook (logbook.py).
# Data: device_id, entry_id, input (register key), kind (one of BUS_EVENT_KINDS),
# plus value/unit/source, reason or error depending on the kind.
EVENT_BUS_INPUT = f"{DOMAIN}_bus_input"
BUS_SENT = "sent"  # a new value reached the unit
BUS_SKIPPED = "skipped"  # the source gives no value that can be sent
BUS_FAILED = "failed"  # a write failed (retried every minute)
BUS_RECOVERED = "recovered"  # writes succeed again after a failure
BUS_EXPIRED = "expired"  # no valid value for BUS_VALUE_VALID: the unit uses its own sensor
BUS_EVENT_KINDS = (BUS_SENT, BUS_SKIPPED, BUS_FAILED, BUS_RECOVERED, BUS_EXPIRED)

DEFAULT_PORT = 502
DEFAULT_SLAVE = 10
DEFAULT_SCAN_INTERVAL = 30  # seconds
# A WS 320 dropped the connection and lost the values when writes came a few
# seconds apart, and took them all with 70 s in between (issue #40).
DEFAULT_WRITE_GAP = 30  # seconds
MAX_WRITE_GAP = 300  # seconds
# Delay of the refresh after a write; writes within it share the refresh.
REFRESH_AFTER_WRITE = 5  # seconds


class MaicoProfile(TypedDict):
    """Capability profile derived from the present registers (discovery.py)."""

    model: str
    features: list[str]
    present_count: int
    total_count: int


MANUFACTURER = "Maico"
DEFAULT_NAME = "Maico KWL"

# Largest contiguous block of registers to read in one Modbus request.
MAX_BLOCK_SIZE = 100

PLATFORMS: list[str] = [
    "binary_sensor",
    "button",
    "fan",
    "number",
    "select",
    "sensor",
    "switch",
]
