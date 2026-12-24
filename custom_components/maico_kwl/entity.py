"""Base entity for the Maico KWL integration."""

from __future__ import annotations

from collections.abc import Iterable
from datetime import datetime
from typing import TypedDict

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory, Platform
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity import Entity
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DEFAULT_NAME, DOMAIN, MANUFACTURER
from .derived import valid_input
from .coordinator import MaicoConfigEntry, MaicoCoordinator
from .modbus_hub import MaicoModbusError
from .register_defs import BUTTON, RegisterDef, RegisterValue

# Entity registry option of an entity the integration disabled because this
# setup no longer created it (see _async_disable_orphaned_entities).
ORPHANED = "orphaned"


async def async_write_register(
    coordinator: MaicoCoordinator,
    reg: RegisterDef,
    value: float | datetime,
    entity_id: str,
) -> None:
    """Write a real-world value to a register on behalf of an entity.

    Raises HomeAssistantError so the UI shows a clear message instead of
    an unexpected error with a traceback. Nothing is written while the device
    does not look like a Maico KWL (see MaicoCoordinator.identity_problem).
    """
    if problem := coordinator.identity_problem:
        raise HomeAssistantError(
            translation_domain=DOMAIN,
            translation_key="unsupported_device",
            translation_placeholders={"details": problem},
        )
    try:
        raw = reg.encode(value)
    except ValueError as err:
        raise HomeAssistantError(
            translation_domain=DOMAIN,
            translation_key="value_out_of_range",
            translation_placeholders={"entity": entity_id, "error": str(err)},
        ) from err
    try:
        await coordinator.hub.write(reg.address, raw)
    except MaicoModbusError as err:
        raise HomeAssistantError(
            translation_domain=DOMAIN,
            translation_key="write_failed",
            translation_placeholders={"entity": entity_id, "error": str(err)},
        ) from err
    coordinator.async_notify_write(reg, raw, value)


def async_add_maico_entities(
    entry: MaicoConfigEntry,
    platform: Platform,
    async_add_entities: AddConfigEntryEntitiesCallback,
    entities: Iterable[Entity],
) -> None:
    """Add a platform's entities and remember them for the orphan cleanup.

    Every platform calls this, also with no entities, so the cleanup knows
    that the platform set up completely.
    """
    entities = list(entities)
    unique_ids = {entity.unique_id for entity in entities if entity.unique_id}
    _async_enable_returned_entities(entry, platform, unique_ids)
    entry.runtime_data.unique_ids.update(unique_ids)
    entry.runtime_data.platforms.add(platform)
    async_add_entities(entities)


def _async_enable_returned_entities(
    entry: MaicoConfigEntry, platform: Platform, unique_ids: set[str]
) -> None:
    """Enable again what the cleanup disabled, now that it is created again.

    Before the entities are added, so they come up enabled right away. HA
    reloads the entry once about 30 s later, as for any entity that is enabled.
    """
    ent_reg = er.async_get(entry.runtime_data.coordinator.hass)
    for unique_id in unique_ids:
        entity_id = ent_reg.async_get_entity_id(platform, DOMAIN, unique_id)
        if entity_id is None:
            continue
        reg_entry = ent_reg.entities[entity_id]
        options = reg_entry.options.get(DOMAIN)
        if (
            options is not None
            and options.get(ORPHANED)
            and reg_entry.disabled_by is er.RegistryEntryDisabler.INTEGRATION
        ):
            ent_reg.async_update_entity_options(entity_id, DOMAIN, None)
            ent_reg.async_update_entity(entity_id, disabled_by=None)


class DeviceFields(TypedDict):
    """What the integration tells the device registry about the unit."""

    identifiers: set[tuple[str, str]]
    manufacturer: str
    name: str
    model: str


def maico_device_fields(
    entry: ConfigEntry, coordinator: MaicoCoordinator
) -> DeviceFields:
    """Fields of the one device every entity of an entry belongs to.

    A plain dict for the device registry: since Home Assistant 2026.12 unpacking
    a DeviceInfo is deprecated, and 2026.10 has no DeviceInfo.as_dict() yet.
    """
    return {
        "identifiers": {(DOMAIN, entry.entry_id)},
        "manufacturer": MANUFACTURER,
        "name": entry.title or DEFAULT_NAME,
        "model": coordinator.profile.get("model", DEFAULT_NAME),
    }


def maico_device_info(
    entry: ConfigEntry, coordinator: MaicoCoordinator
) -> DeviceInfo:
    """The device info of the entities, see maico_device_fields."""
    fields = maico_device_fields(entry, coordinator)
    return DeviceInfo(
        identifiers=fields["identifiers"],
        manufacturer=fields["manufacturer"],
        name=fields["name"],
        model=fields["model"],
    )


class MaicoEntity(CoordinatorEntity[MaicoCoordinator]):
    """Common base: device info, unique id and availability for one register."""

    _attr_has_entity_name = True

    def __init__(
        self,
        coordinator: MaicoCoordinator,
        entry: ConfigEntry,
        reg: RegisterDef,
    ) -> None:
        super().__init__(coordinator)
        self._reg = reg
        self._attr_unique_id = f"{entry.entry_id}_{reg.key}"
        # Display name comes from the translation files (entity.<platform>.<key>.name),
        # the icon from icons.json; English in translations/en.json is the fallback.
        self._attr_translation_key = reg.key
        self._attr_entity_registry_enabled_default = reg.enabled_default
        if reg.entity_category:
            self._attr_entity_category = EntityCategory(reg.entity_category)
        self._attr_device_info = maico_device_info(entry, coordinator)

    @property
    def available(self) -> bool:
        if not super().available:
            return False
        # Buttons / write-only registers have no polled value.
        if self._reg.platform == BUTTON or not self._reg.readable:
            return True
        return self._reg.key in self.coordinator.data

    @property
    def _value(self) -> RegisterValue | None:
        """The decoded value for this register, or None if absent this cycle."""
        return self.coordinator.data.get(self._reg.key)

    @property
    def _number(self) -> float | None:
        """The value of a numeric register, or None if absent this cycle."""
        value = self._value
        return value if isinstance(value, (int, float)) else None

    async def _async_write(self, value: float | datetime) -> None:
        """Write a real-world value to this entity's register."""
        await async_write_register(self.coordinator, self._reg, value, self.entity_id)


class MaicoDerivedEntity(CoordinatorEntity[MaicoCoordinator]):
    """Common base for values computed from several registers."""

    _attr_has_entity_name = True

    def __init__(
        self,
        coordinator: MaicoCoordinator,
        entry: ConfigEntry,
        key: str,
        sources: tuple[str, ...],
    ) -> None:
        super().__init__(coordinator)
        self._sources = sources
        self._attr_unique_id = f"{entry.entry_id}_{key}"
        self._attr_translation_key = key
        self._attr_device_info = maico_device_info(entry, coordinator)

    @property
    def available(self) -> bool:
        """Unavailable while a source is missing or no valid measurement."""
        return super().available and all(
            key in self.coordinator.data
            and (
                not isinstance(value := self.coordinator.data[key], (int, float))
                or valid_input(key, value)
            )
            for key in self._sources
        )

    @property
    def _numbers(self) -> list[float] | None:
        """The source values in order, or None if one is missing or invalid."""
        numbers: list[float] = []
        for key in self._sources:
            value = self.coordinator.data.get(key)
            if not isinstance(value, (int, float)) or not valid_input(key, value):
                return None
            numbers.append(float(value))
        return numbers
