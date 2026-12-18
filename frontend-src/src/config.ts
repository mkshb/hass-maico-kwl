// The card's config: its check and the editor form.

import { DOMAIN } from "./device";
import { browserLocalize, type StringKey } from "./localize";
import type { MaicoKwlCardConfig } from "./types";

/** Controls a card can leave out, e.g. all but boost on a wall display. */
export const HIDEABLE_CONTROLS = ["mode", "boost", "season", "level"] as const;
export type HideableControl = (typeof HIDEABLE_CONTROLS)[number];

/** The ventilation levels, from off to the highest. */
export const LEVELS = ["off", "humidity_protection", "reduced", "nominal", "intensive"] as const;
export type Level = (typeof LEVELS)[number];

/** The unit's operating modes. */
export const MODES = ["off", "manual", "auto_time", "auto_sensor", "eco_supply_air", "eco_exhaust_air"] as const;
export type Mode = (typeof MODES)[number];

const CONTROL_LABELS: Record<HideableControl, StringKey> = {
  mode: "operating_mode",
  boost: "boost",
  season: "season",
  level: "ventilation_level",
};

const FIELD_LABELS: Record<string, StringKey> = {
  device_id: "editor_device",
  hide_controls: "editor_hide_controls",
  hide_levels: "editor_hide_levels",
  hide_modes: "editor_hide_modes",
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
  checkedList(config, "hide_levels", LEVELS);
  checkedList(config, "hide_modes", MODES);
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

/** What the config hides of the controls. */
export interface Hidden {
  controls: ReadonlySet<HideableControl>;
  levels: ReadonlySet<Level>;
  modes: ReadonlySet<Mode>;
}

export function hidden(config: MaicoKwlCardConfig | undefined): Hidden {
  const list = <T extends string>(key: string, allowed: readonly T[]) =>
    new Set(config ? checkedList(config, key, allowed) : []);
  return {
    controls: list("hide_controls", HIDEABLE_CONTROLS),
    levels: list("hide_levels", LEVELS),
    modes: list("hide_modes", MODES),
  };
}

const checkboxes = <T extends string>(values: readonly T[], label: (value: T) => StringKey) => ({
  select: {
    multiple: true,
    mode: "list",
    options: values.map((value) => ({ value, label: browserLocalize(label(value)) })),
  },
});

/**
 * The editor: HA's own form. The lists say what to hide, so a card without
 * them, and a form with nothing ticked, shows everything.
 */
export function configForm() {
  return {
    schema: [
      { name: "device_id", selector: { device: { filter: { integration: DOMAIN } } } },
      { name: "hide_controls", selector: checkboxes(HIDEABLE_CONTROLS, (c) => CONTROL_LABELS[c]) },
      { name: "hide_levels", selector: checkboxes(LEVELS, (level) => `level_${level}` as const) },
      { name: "hide_modes", selector: checkboxes(MODES, (mode) => `mode_${mode}` as const) },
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
