import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";

import { DOMAIN, KwlDevice, maicoDeviceIds } from "./device";
import { REPORTED, controlStyles, renderControls, type Control, type ControlsContext } from "./controls";
import { ENERGY_KEYS, energyStyles, renderEnergy, type EnergyToday } from "./energy";
import { renderHeader, headerStyles } from "./header";
import { browserLocalize, localize } from "./localize";
import { renderSchematic, schematicStyles } from "./schematic";
import { buildTiles, renderTiles, tileStyles } from "./tiles";
import type { HomeAssistant, MaicoKwlCardConfig } from "./types";

const CARD_TYPE = "maico-kwl-card";
const DOCUMENTATION_URL = "https://github.com/mkshb/hass-maico-kwl#dashboard-card";

// The unit applies a change slowly and the integration reports it with its
// next poll (30 s by default), so a change is shown at once and kept for up
// to this long while the unit has not confirmed it yet.
const PENDING_TIMEOUT_MS = 35_000;

// Below this card width the level bar shows icons instead of words.
const NARROW_PX = 400;
const SCHEMATIC_WIDTH = 420;
// Before the card is rendered: diagram, tiles, controls and a filter.
const ESTIMATED_CARD_SIZE = 15;
// How often today's energies are read from the statistics.
const ENERGY_REFRESH_MS = 5 * 60_000;
// The card's own clock: ages of bus values and the energy refresh follow it,
// not unrelated updates from HA.
const CLOCK_MS = 60_000;
const SCHEMATIC_MAX_PX = 460;

/**
 * The config, or an error HA shows as an error card (the previous config
 * stays). An empty device_id, as the form leaves it when the unit is cleared,
 * means the first unit. Keys HA adds itself (grid_options, visibility,
 * view_layout) are left alone.
 */
function checkedConfig(config: MaicoKwlCardConfig): MaicoKwlCardConfig {
  if (typeof config !== "object" || config === null || Array.isArray(config)) {
    throw new Error("Invalid configuration: expected an object.");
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

/** A card HA offers when the user picks an entity in the card picker. */
interface EntitySuggestion {
  config: MaicoKwlCardConfig;
  label?: string;
}

interface Pending {
  value: string;
  timer: number;
}

export class MaicoKwlCard extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;

  @state() private _config?: MaicoKwlCardConfig;

  private readonly _uid = `kwl${Math.random().toString(36).slice(2, 10)}`;

  @state() private _pending = new Map<Control, Pending>();

  @state() private _messagesExpanded = false;

  /** Rendered width of the card, for the narrow layout. */
  @state() private _width = 0;

  private _resizeObserver?: ResizeObserver;

  /** Today's energies in kWh, from the recorder statistics. */
  @state() private _energyToday?: EnergyToday;

  private _energyFetchedAt = 0;

  /**
   * The entities the last render read: the unit's own and the sources of its
   * bus values. A new hass object only renders the card when one of them, the
   * registry, the language or the theme changed; HA keeps the state object of
   * an entity that did not change.
   */
  private _watched: string[] = [];

  /** Whether the last render showed bus values, whose age follows the clock. */
  private _showsBusValues = false;

  private _clock?: number;

  public setConfig(config: MaicoKwlCardConfig): void {
    config = checkedConfig(config);
    if (config.device_id !== this._config?.device_id) {
      // Another unit: its energy is read anew, not taken from the last one.
      this._energyToday = undefined;
      this._energyFetchedAt = 0;
    }
    this._config = config;
  }

  /** Height in units of 50 px, for the masonry view to balance its columns. */
  public getCardSize(): number {
    const height = this.getBoundingClientRect().height;
    return height > 0 ? Math.max(1, Math.ceil(height / 50)) : ESTIMATED_CARD_SIZE;
  }

  /**
   * Size in the sections view: a full section by default, at least 9 of its
   * 12 columns (about 330 px, below which the diagram gets too small). No
   * rows, so the grid leaves the card its own height.
   */
  public getGridOptions(): { columns: number; min_columns: number; max_columns: number } {
    return { columns: 12, min_columns: 9, max_columns: 12 };
  }

  /** The editor: HA's own form with a unit picker, no custom element. */
  public static getConfigForm() {
    return {
      schema: [{ name: "device_id", selector: { device: { filter: { integration: DOMAIN } } } }],
      computeLabel: () => browserLocalize("editor_device"),
      assertConfig: (config: MaicoKwlCardConfig) => {
        checkedConfig(config);
      },
    };
  }

  /**
   * Offered in the card picker (HA 2026.6 and newer) when the user picks an
   * entity of a Maico unit: the card for that unit.
   */
  public static getEntitySuggestion(hass: HomeAssistant, entityId: string): EntitySuggestion | null {
    const entry = hass.entities[entityId];
    if (entry?.platform !== DOMAIN || !entry.device_id) return null;
    return { config: { type: `custom:${CARD_TYPE}`, device_id: entry.device_id } };
  }

  public static getStubConfig(hass: HomeAssistant): Omit<MaicoKwlCardConfig, "type"> {
    const [deviceId] = maicoDeviceIds(hass);
    return deviceId ? { device_id: deviceId } : {};
  }

  public connectedCallback(): void {
    super.connectedCallback();
    this._clock ??= window.setInterval(() => this._onClock(), CLOCK_MS);
    this._resizeObserver ??= new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width);
      // Render in the next frame: a layout change inside the callback would
      // start the observer again ("ResizeObserver loop", reported by Safari).
      if (width !== this._width) requestAnimationFrame(() => (this._width = width));
    });
    this._resizeObserver.observe(this);
  }

  public disconnectedCallback(): void {
    super.disconnectedCallback();
    window.clearInterval(this._clock);
    this._clock = undefined;
    this._resizeObserver?.disconnect();
    for (const control of [...this._pending.keys()]) this._clearPending(control);
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    // A pending change is done once the unit reports the value.
    if (!changed.has("hass") || !this._pending.size || !this.hass) return;
    const device = this._device();
    if (!device) return;
    for (const [control, pending] of this._pending) {
      if (REPORTED[control](device) === pending.value) this._clearPending(control);
    }
  }

  protected shouldUpdate(changed: PropertyValues<this>): boolean {
    // Anything but hass (config, width, pending changes, energy) renders.
    if (!changed.has("hass") || changed.size > 1) return true;
    const old = changed.get("hass") as HomeAssistant | undefined;
    const hass = this.hass;
    if (!old || !hass) return true;
    if (
      old.entities !== hass.entities ||
      old.devices !== hass.devices ||
      old.language !== hass.language ||
      old.locale !== hass.locale ||
      old.themes?.darkMode !== hass.themes?.darkMode
    ) {
      return true;
    }
    return this._watched.some((entityId) => old.states[entityId] !== hass.states[entityId]);
  }

  private _onClock(): void {
    if (this.hass && Date.now() - this._energyFetchedAt > ENERGY_REFRESH_MS) this._fetchEnergyToday();
    // "no value for 12 min" changes with the time alone.
    if (this._showsBusValues) this.requestUpdate();
  }

  protected firstUpdated(): void {
    // Measure right away: the resize observer reports later (in Safari after
    // the first paint), and a narrow card would flash its wide layout.
    const width = Math.round(this.getBoundingClientRect().width);
    if (width) this._width = width;
  }

  protected updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    const inputs = changed.has("hass") || changed.has("_config" as keyof MaicoKwlCard);
    if (inputs && Date.now() - this._energyFetchedAt > ENERGY_REFRESH_MS) {
      this._fetchEnergyToday();
    }
  }

  /** The energy sensors count up for ever; today's share is their change since midnight. */
  private async _fetchEnergyToday(): Promise<void> {
    // Also without energy entities: no new lookup on every update.
    this._energyFetchedAt = Date.now();
    const sources = this._energySources();
    if (!sources.length) {
      this._energyToday = undefined;
      return;
    }
    const results = await Promise.all(
      sources.map(async ([field, entityId]) => {
        try {
          const result = await this.hass!.callWS<{ change?: number | null }>({
            type: "recorder/statistic_during_period",
            statistic_id: entityId,
            calendar: { period: "day" },
            types: ["change"],
          });
          return [field, typeof result.change === "number" ? Math.max(0, result.change) : undefined] as const;
        } catch {
          // No statistics yet (e.g. a new entity): leave that value out.
          return [field, undefined] as const;
        }
      }),
    );
    const energy: EnergyToday = {};
    for (const [field, value] of results) if (value !== undefined) energy[field] = value;
    // The unit may have changed while the answers were on their way.
    if (this._energySourcesKey() === sources.map(([, id]) => id).join()) {
      this._energyToday = Object.keys(energy).length ? energy : undefined;
    }
  }

  /** The unit's energy counters, by the field of today's energy they fill. */
  private _energySources(): [keyof EnergyToday, string][] {
    const device = this.hass && this._device();
    if (!device) return [];
    return ENERGY_KEYS.flatMap(([field, key]) => {
      const entityId = device.entityId(key);
      return entityId ? [[field, entityId] as [keyof EnergyToday, string]] : [];
    });
  }

  private _energySourcesKey(): string {
    return this._energySources().map(([, id]) => id).join();
  }

  /** Drop the pending change of a control, or only this one if given. */
  private _clearPending(control: Control, only?: Pending): void {
    const pending = this._pending.get(control);
    if (!pending || (only && pending !== only)) return;
    window.clearTimeout(pending.timer);
    this._pending.delete(control);
    this._pending = new Map(this._pending);
  }

  private _controls(device: KwlDevice): ControlsContext {
    return {
      hass: this.hass!,
      device,
      narrow: this._width > 0 && this._width < NARROW_PX,
      moreInfo: (key) => this._moreInfo(device.entityId(key)),
      shown: (control) => this._pending.get(control)?.value ?? REPORTED[control](device),
      pending: (control) => this._pending.has(control),
      change: (control, value, send) => {
        this._clearPending(control);
        if (REPORTED[control](device) === value) {
          // Nothing to wait for, and nothing to undo if HA refuses it.
          send().catch(() => undefined);
          return;
        }
        const pending: Pending = { value, timer: 0 };
        pending.timer = window.setTimeout(() => this._clearPending(control, pending), PENDING_TIMEOUT_MS);
        this._pending = new Map(this._pending).set(control, pending);
        // A refused call undoes its own change only, not a later one.
        send().catch(() => this._clearPending(control, pending));
      },
    };
  }

  /** The configured unit, or the only/first one when none is configured. */
  private _device(): KwlDevice | undefined {
    const deviceId = this._config?.device_id ?? maicoDeviceIds(this.hass!)[0];
    if (!deviceId || !this.hass!.devices[deviceId]) return undefined;
    return new KwlDevice(this.hass!, deviceId);
  }

  protected render() {
    if (!this.hass || !this._config) return nothing;
    const device = this._device();
    if (!device) {
      this._watched = [];
      this._showsBusValues = false;
      const message = this._config.device_id ? "device_missing" : "no_device";
      return html`<ha-card><p class="empty">${localize(this.hass, message)}</p></ha-card>`;
    }
    const tiles = buildTiles(this.hass, device, this._energyToday);
    const busSources = tiles.filter((tile) => tile.bus && tile.moreInfo).map((tile) => tile.moreInfo!);
    const external = tiles.filter((tile) => tile.external).map((tile) => tile.external!);
    this._watched = [...device.entityIds, ...busSources, ...external];
    this._showsBusValues = busSources.length > 0;
    return html`
      <ha-card class=${this.hass.themes?.darkMode ? "dark" : ""}>
        ${renderHeader({
          hass: this.hass,
          device,
          expanded: this._messagesExpanded,
          toggle: () => (this._messagesExpanded = !this._messagesExpanded),
          moreInfo: (key) => this._moreInfo(device.entityId(key)),
        })}
        <div class="content">
          ${renderSchematic({
            hass: this.hass,
            device,
            uid: this._uid,
            // The SVG is 420 units wide, drawn into the card minus its padding.
            scale: this._width ? SCHEMATIC_WIDTH / Math.min(SCHEMATIC_MAX_PX, this._width - 32) : 1,
            moreInfo: (key) => this._moreInfo(device.entityId(key)),
          })}
          ${renderTiles(this.hass, tiles, (entityId) => this._moreInfo(entityId))}
          ${renderEnergy(this.hass, device, this._energyToday, (key) => this._moreInfo(device.entityId(key)))}
          ${renderControls(this._controls(device))}
        </div>
      </ha-card>
    `;
  }

  private _moreInfo(entityId: string | undefined): void {
    if (!entityId) return;
    this.dispatchEvent(
      new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }),
    );
  }

  static styles = [
    headerStyles,
    schematicStyles,
    tileStyles,
    energyStyles,
    controlStyles,
    css`
    /* A block, not the default inline: resize observers skip inline boxes. */
    :host {
      display: block;
    }
    ha-card {
      color: var(--primary-text-color);
      --kwl-bus-bg: #dcebf6;
      --kwl-bus-fg: #01497c;
      --kwl-warn-bg: #fff1dc;
      --kwl-warn-fg: #7a4a00;
      --kwl-good: #2e7d32;
      --kwl-moderate: #f9a825;
      --kwl-poor: #c62828;
      --kwl-fault-bg: #fde7e7;
      --kwl-fault-fg: #9b1c1c;
      --kwl-power: #757575;
      --kwl-heating: #e65100;
    }
    ha-card.dark {
      --kwl-bus-bg: #123447;
      --kwl-bus-fg: #8fd3f7;
      --kwl-warn-bg: #3b2c12;
      --kwl-warn-fg: #ffcc80;
      --kwl-good: #81c784;
      --kwl-moderate: #ffd54f;
      --kwl-poor: #ef5350;
      --kwl-fault-bg: #4a1c1c;
      --kwl-fault-fg: #ffb4b4;
      --kwl-power: #b0b0b0;
      --kwl-heating: #ffa040;
    }
    .content {
      padding: 16px;
    }
    .empty {
      padding: 16px;
      margin: 0;
      color: var(--secondary-text-color);
    }
  `,
  ];
}

declare global {
  interface Window {
    customCards?: {
      type: string;
      name: string;
      description: string;
      preview?: boolean;
      documentationURL?: string;
      getEntitySuggestion?: (hass: HomeAssistant, entityId: string) => EntitySuggestion | null;
    }[];
  }
}

if (!customElements.get(CARD_TYPE)) {
  customElements.define(CARD_TYPE, MaicoKwlCard);
  window.customCards = window.customCards ?? [];
  window.customCards.push({
    type: CARD_TYPE,
    name: browserLocalize("card_name"),
    description: browserLocalize("card_description"),
    preview: true,
    documentationURL: DOCUMENTATION_URL,
    getEntitySuggestion: (hass, entityId) => MaicoKwlCard.getEntitySuggestion(hass, entityId),
  });
}
