// The parts of the frontend's hass object the card uses.

export interface HassEntityRegistryEntry {
  entity_id: string;
  device_id?: string;
  platform: string;
  translation_key?: string;
  hidden?: boolean;
}

export interface HassDevice {
  id: string;
  name: string | null;
  name_by_user: string | null;
}

export interface HassEntityState {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
  last_changed: string;
  last_updated: string;
}

export interface HomeAssistant {
  states: Record<string, HassEntityState>;
  entities: Record<string, HassEntityRegistryEntry>;
  devices: Record<string, HassDevice>;
  language: string;
  locale?: { language: string };
  themes?: { darkMode?: boolean };
  formatEntityState(state: HassEntityState, value?: string): string;
  formatEntityAttributeValue(state: HassEntityState, attribute: string, value?: unknown): string;
  callService(domain: string, service: string, data?: Record<string, unknown>): Promise<unknown>;
  callWS<T>(message: Record<string, unknown>): Promise<T>;
}

export interface MaicoKwlCardConfig {
  type: string;
  device_id?: string;
  /** Controls left out, e.g. all but boost on a wall display. */
  hide_controls?: ("mode" | "boost" | "season" | "level")[];
  /** Levels left out of the level bar. */
  hide_levels?: ("off" | "humidity_protection" | "reduced" | "nominal" | "intensive")[];
  /** Operating modes left out of the mode select. */
  hide_modes?: ("off" | "manual" | "auto_time" | "auto_sensor" | "eco_supply_air" | "eco_exhaust_air")[];
  /** Taps on values open no entity dialogs. */
  disable_more_info?: boolean;
}
