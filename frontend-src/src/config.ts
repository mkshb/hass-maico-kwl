// The card's config: its check and the editor form.

import { DOMAIN } from "./device";
import { browserLocalize, type StringKey } from "./localize";
import type { MaicoKwlCardConfig } from "./types";

/** Controls a card can leave out, e.g. all but boost on a wall display. */
export const HIDEABLE_CONTROLS = ["mode", "boost", "season", "level"] as const;
export type HideableControl = (typeof HIDEABLE_CONTROLS)[number];

const CONTROL_LABELS: Record<HideableControl, StringKey> = {
  mode: "operating_mode",
  boost: "boost",
  season: "season",
  level: "ventilation_level",
};

const FIELD_LABELS: Record<string, StringKey> = {
  device_id: "editor_device",
  hide_controls: "editor_hide_controls",
  disable_more_info: "editor_disable_more_info",
};

/** A list of allowed values; unset means an empty list. */
function checkedList<T extends string>(config: MaicoKwlCardConfig, key: string, allowed: readonly T[]): T[] {
  const value = (config as unknown as Record<string, unknown>)[key];
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.some((item) => !(allowed as readonly unknown[]).includes(item))) {
    throw new Error(
      `Invalid configuration: ${key} must be a list of ${allowed.join(", ")}, got ${JSON.stringify(value)}.`,
    );
  }
  return value as T[];
}

/**
 * The config, or an error HA shows as an error card (the previous config
 * stays). An empty device_id, as the form leaves it when the unit is cleared,
 * means the first unit. Keys HA adds itself (grid_options, visibility,
 * view_layout) are left alone.
 */
export function checkedConfig(config: MaicoKwlCardConfig): MaicoKwlCardConfig {
  if (typeof config !== "object" || config === null || Array.isArray(config)) {
    throw new Error("Invalid configuration: expected an object.");
  }
  checkedList(config, "hide_controls", HIDEABLE_CONTROLS);
  const { disable_more_info: noDialogs } = config;
  if (noDialogs !== undefined && noDialogs !== null && typeof noDialogs !== "boolean") {
    throw new Error(`Invalid configuration: disable_more_info must be true or false, got ${JSON.stringify(noDialogs)}.`);
  }
  if (config.device_id === undefined || config.device_id === null) return config;
  if (typeof config.device_id !== "string") {
    throw new Error(
      `Invalid configuration: device_id must be the id of a Maico KWL unit, got ${JSON.stringify(config.device_id)}.`,
    );
  }
  if (config.device_id.trim() === "") {
    const { device_id: _empty, ...rest } = config;
    return rest;
  }
  return config;
}

/** The controls the config hides. */
export function hiddenControls(config: MaicoKwlCardConfig | undefined): ReadonlySet<HideableControl> {
  return new Set(config ? checkedList(config, "hide_controls", HIDEABLE_CONTROLS) : []);
}

const options = <T extends string>(values: readonly T[], label: (value: T) => StringKey) =>
  values.map((value) => ({ value, label: browserLocalize(label(value)) }));

/**
 * The editor: HA's own form. The lists say what to hide, so a card without
 * them, and a form with nothing ticked, shows everything.
 */
export function configForm() {
  return {
    schema: [
      { name: "device_id", selector: { device: { filter: { integration: DOMAIN } } } },
      {
        name: "hide_controls",
        selector: {
          select: { multiple: true, mode: "list", options: options(HIDEABLE_CONTROLS, (c) => CONTROL_LABELS[c]) },
        },
      },
      { name: "disable_more_info", selector: { boolean: {} } },
    ],
    computeLabel: (schema: { name: string }) => {
      const key = FIELD_LABELS[schema.name];
      return key ? browserLocalize(key) : undefined;
    },
    assertConfig: (config: MaicoKwlCardConfig) => {
      checkedConfig(config);
    },
  };
}
