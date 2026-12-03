"""Shared fixtures: a simulated Maico unit behind a fake Modbus connection.

Only the connection the HA modbus integration builds is replaced, so its
connection sharing and the real hub, discovery, coordinator and entities run
against it.
"""

from __future__ import annotations

from collections.abc import Generator
from dataclasses import dataclass, field
from unittest.mock import patch

import pytest
from modbus_connection import (
    ClientClosedError,
    ModbusConnectionError,
    ModbusExceptionError,
    ModbusTcpParams,
    ModbusTimeoutError,
)
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.maico_kwl.const import (
    CONF_HOST,
    CONF_PORT,
    CONF_SCAN_INTERVAL,
    CONF_SLAVE,
    DOMAIN,
)
from custom_components.maico_kwl.modbus_hub import MaicoModbusHub

HOST = "192.0.2.10"
PORT = 502
SLAVE = 10

# Register values of a typical unit (raw words as the device returns them).
DEFAULT_REGISTERS: dict[int, int] = {
    100: 2026,  # unit clock: 2026-09-26 10:30:15
    101: 9,
    102: 26,
    103: 10,
    104: 30,
    105: 15,
    106: 0,  # off level allowed
    107: 0,  # control panel not locked
    108: 0,  # german
    109: 2,  # internal room temperature sensor
    150: 6,
    151: 12,
    152: 3,
    153: 30,
    154: 100,
    155: 150,
    156: 200,
    300: 0xFFF6,  # -1.0 degC offset
    301: 12,
    302: 260,
    401: 0,  # fault code high word
    402: 0,  # fault code low word
    403: 0,
    404: 0,
    550: 3,  # auto_sensor
    551: 0,
    552: 0,  # winter
    553: 215,  # 21.5 degC
    554: 3,  # nominal
    650: 3,  # nominal
    651: 1450,
    652: 1500,
    653: 150,
    654: 148,
    655: 120,
    656: 300,
    657: 60,
    700: 215,
    701: 0,
    702: 0,
    703: 0xFFCE,  # -5.0 degC
    704: 180,
    705: 220,
    706: 0xFFF3,  # -1.3 degC: both sides of the exchanger pass 1173 W
    750: 45,  # humidity is not scaled on this unit
    800: 1,
    801: 1,
    802: 0,
    803: 0,
    804: 0,
    850: 0,
    851: 12,
    852: 0,
    853: 300,
    854: 1,  # 65536 + 10 = 65546 h, checks the High/Low word pairing
    855: 10,
    856: 0,
    857: 5,
    858: 1,
    859: 327,
    900: 50,
}

# Registers this simulated unit does not implement (Illegal Data Address):
# EnOcean, the extra sensor inputs and the ZP1 extension module.
DEFAULT_ABSENT: set[int] = (
    set(range(350, 374))
    | set(range(751, 763))
    | set(range(805, 809))
    | set(range(860, 870))
)


class FakeResponse:
    """Successful read/write response."""

    def __init__(self, registers: list[int] | None = None) -> None:
        self.registers = registers or []

    def isError(self) -> bool:  # noqa: N802
        return False


class FakeExceptionResponse:
    """Modbus exception response (the device answered with an error code)."""

    def __init__(self, code: int) -> None:
        self.exception_code = code

    def isError(self) -> bool:  # noqa: N802
        return True

    def __repr__(self) -> str:
        return f"ExceptionResponse(code={self.exception_code})"


@dataclass
class FakeDevice:
    """State of the simulated unit, shared by all fake connections."""

    registers: dict[int, int] = field(default_factory=lambda: dict(DEFAULT_REGISTERS))
    absent: set[int] = field(default_factory=lambda: set(DEFAULT_ABSENT))
    online: bool = True
    # Connections the unit accepts at once; a real Maico KWL accepts one and
    # ignores further ones (None: no limit).
    max_connections: int | None = None
    # Go offline after this many successful reads (None: never).
    fail_after_reads: int | None = None
    # Exception code returned for writes (None: writes succeed).
    write_exception: int | None = None
    # Answer reads of more than one register with the last one missing, like
    # a faulty gateway.
    short_blocks: bool = False
    reads: int = 0
    writes: list[tuple[int, list[int]]] = field(default_factory=list)
    clients: list[FakeConnection] = field(default_factory=list)

    def check_online(self) -> None:
        if self.fail_after_reads is not None and self.reads >= self.fail_after_reads:
            self.online = False
        if not self.online:
            raise ModbusConnectionError("simulated connection loss")

    @property
    def open_connections(self) -> int:
        return sum(1 for client in self.clients if client.connected)


class FakeConnection:
    """Stand-in for the ModbusConnection of the HA modbus integration.

    Its read and write methods answer like the device, with a response or an
    exception response; FakeUnit turns that into what a ModbusUnit returns or
    raises. Like the real one, it opens on the first request and reopens after
    a drop.
    """

    def __init__(self, device: FakeDevice, params: ModbusTcpParams | None = None) -> None:
        self._device = device
        self.params = params
        self.connected = False
        self.closed = False
        device.clients.append(self)

    async def connect(self) -> None:
        if self.closed:
            raise ClientClosedError("connection is closed")
        if self.connected:
            return
        limit = self._device.max_connections
        if limit is not None and self._device.open_connections >= limit:
            # Ignored, like the unit does.
            raise ModbusTimeoutError("simulated: connection ignored")
        if not self._device.online:
            raise ModbusConnectionError("simulated: cannot connect")
        self.connected = True

    def drop(self) -> None:
        """Lose the link; the next request opens it again."""
        self.connected = False

    async def disconnect(self) -> None:
        self.drop()

    async def close(self) -> None:
        self.closed = True
        self.connected = False

    def for_unit(self, unit_id: int) -> FakeUnit:
        return FakeUnit(self, unit_id)

    async def read_holding_registers(
        self, *, address: int, count: int, device_id: int
    ) -> FakeResponse | FakeExceptionResponse:
        self._device.check_online()
        self._device.reads += 1
        span = range(address, address + count)
        if any(addr in self._device.absent for addr in span):
            return FakeExceptionResponse(2)
        registers = [self._device.registers.get(addr, 0) for addr in span]
        if self._device.short_blocks and count > 1:
            registers = registers[:-1]
        return FakeResponse(registers)

    async def write_register(
        self, *, address: int, value: int, device_id: int
    ) -> FakeResponse | FakeExceptionResponse:
        return await self.write_registers(
            address=address, values=[value], device_id=device_id
        )

    async def write_registers(
        self, *, address: int, values: list[int], device_id: int
    ) -> FakeResponse | FakeExceptionResponse:
        self._device.check_online()
        if self._device.write_exception is not None:
            return FakeExceptionResponse(self._device.write_exception)
        self._device.writes.append((address, list(values)))
        for offset, value in enumerate(values):
            self._device.registers[address + offset] = value
        return FakeResponse()


class FakeUnit:
    """Stand-in for a ModbusUnit on a FakeConnection."""

    def __init__(self, connection: FakeConnection, unit_id: int) -> None:
        self._connection = connection
        self._unit_id = unit_id

    @property
    def connected(self) -> bool:
        return self._connection.connected

    async def read_holding_registers(self, address: int, count: int) -> list[int]:
        result = await self._request(
            "read_holding_registers", address=address, count=count
        )
        return list(result.registers)

    async def write_register(self, address: int, value: int) -> None:
        await self._request("write_register", address=address, value=value)

    async def write_registers(self, address: int, values: list[int]) -> None:
        await self._request("write_registers", address=address, values=values)

    async def _request(self, method: str, **kwargs) -> FakeResponse:
        await self._connection.connect()
        try:
            # Looked up per call, so a test can replace it on the connection.
            result = await getattr(self._connection, method)(
                device_id=self._unit_id, **kwargs
            )
        except ModbusConnectionError:
            self._connection.drop()
            raise
        if result.isError():
            raise ModbusExceptionError.from_code(result.exception_code)
        return result


def fake_hub(device: FakeDevice) -> MaicoModbusHub:
    """A hub on a connection of its own to the simulated unit."""
    return MaicoModbusHub(FakeConnection(device).for_unit(SLAVE))


@pytest.fixture(autouse=True)
def no_probe_retry_delay() -> Generator[None]:
    """Ask a register again at once instead of after a second."""
    with patch("custom_components.maico_kwl.discovery.PROBE_RETRY_DELAY", 0):
        yield


@pytest.fixture(autouse=True)
def no_write_gap() -> Generator[None]:
    """Send writes at once; tests of the write gap set it in the options."""
    with patch("custom_components.maico_kwl.DEFAULT_WRITE_GAP", 0):
        yield


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    """Allow loading the integration from custom_components."""
    return


@pytest.fixture
def device() -> Generator[FakeDevice]:
    """Replace the Modbus connections of HA with a simulated Maico unit."""
    fake = FakeDevice()
    with patch(
        "homeassistant.components.modbus.connection.ModbusConnection",
        side_effect=lambda params: FakeConnection(fake, params),
    ):
        yield fake


@pytest.fixture
def config_entry() -> MockConfigEntry:
    """A config entry for the simulated unit."""
    return MockConfigEntry(
        domain=DOMAIN,
        title=f"Maico KWL ({HOST})",
        data={
            CONF_HOST: HOST,
            CONF_PORT: PORT,
            CONF_SLAVE: SLAVE,
            CONF_SCAN_INTERVAL: 30,
        },
        unique_id=f"{HOST}:{PORT}:{SLAVE}",
    )
