import { css, html, nothing, type TemplateResult } from "lit";

import type { KwlDevice } from "./device";
import { KEY, type EntityKey } from "./keys";
import { localize, type StringKey } from "./localize";
import type { HomeAssistant } from "./types";

/** Energy of today in kWh, from the recorder statistics of the unit's counters. */
export interface EnergyToday {
  recovered?: number;
  ventilation?: number;
  heating?: number;
}

/** The counters read for today, by the field they fill. */
export const ENERGY_KEYS: [keyof EnergyToday, EntityKey][] = [
  ["recovered", KEY.heatRecoveryEnergy],
  ["ventilation", KEY.ventilationEnergy],
  ["heating", KEY.heatingEnergy],
];

/**
 * Recovered heat per kWh the fans drew today. The integration counts both
 * over the same intervals; the daily statistics of the two counters would
 * not match on a day the meter started or had a gap.
 */
export function factorToday(device: KwlDevice): number | undefined {
  const today = device.attribute<unknown>(KEY.annualPerformanceFactor, "today");
  return typeof today === "number" ? today : undefined;
}

export function formatNumber(hass: HomeAssistant, value: number, digits: number): string {
  const language = hass.locale?.language ?? hass.language ?? "en";
  return new Intl.NumberFormat(language, { maximumFractionDigits: digits }).format(value);
}

export function formatKwh(hass: HomeAssistant, value: number): string {
  return `${formatNumber(hass, value, value < 10 ? 2 : 1)} kWh`;
}

interface Row {
  label: StringKey;
  key: EntityKey;
  value: number;
  kind: "recovered" | "power" | "heating";
}

/**
 * Today's recovered heat against the electricity the unit drew, as bars on
 * one scale. Only with the meter's ventilation energy, else there is nothing
 * to compare the heat with.
 */
export function renderEnergy(
  hass: HomeAssistant,
  device: KwlDevice,
  energy: EnergyToday | undefined,
  moreInfo: ((key: EntityKey) => void) | undefined,
): TemplateResult | typeof nothing {
  if (!device.entityId(KEY.ventilationEnergy) || energy?.ventilation === undefined) return nothing;
  const t = (key: StringKey, values?: Record<string, string | number>) => localize(hass, key, values);
  const rows: Row[] = [];
  if (energy.recovered !== undefined) {
    rows.push({ label: "energy_recovered", key: KEY.heatRecoveryEnergy, value: energy.recovered, kind: "recovered" });
  }
  rows.push({ label: "energy_ventilation", key: KEY.ventilationEnergy, value: energy.ventilation, kind: "power" });
  if (energy.heating !== undefined && energy.heating > 0) {
    rows.push({ label: "energy_heating", key: KEY.heatingEnergy, value: energy.heating, kind: "heating" });
  }
  const max = Math.max(...rows.map((row) => row.value));
  const factor = factorToday(device);

  return html`
    <div class="energy">
      <div class="energy-head">
        <span class="control-label">${t("energy_title")}</span>
        ${factor !== undefined
          ? html`<span class="hint">${t("energy_factor", { value: formatNumber(hass, factor, 1) })}</span>`
          : nothing}
      </div>
      ${rows.map((row) => {
        // A sliver stays visible next to a much larger value.
        const share = max > 0 ? Math.max(0.015, row.value / max) : 0;
        const content = html`
          <span class="energy-line">
            <span>${t(row.label)}</span>
            <span class="energy-value">${formatKwh(hass, row.value)}</span>
          </span>
          <span class="bar"><span class=${`bar-fill energy-${row.kind}`} style=${`width: ${share * 100}%`}></span></span>
        `;
        return moreInfo
          ? html`<button type="button" class="energy-row" @click=${() => moreInfo(row.key)}>${content}</button>`
          : html`<div class="energy-row">${content}</div>`;
      })}
    </div>
  `;
}

export const energyStyles = css`
  .energy {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 16px;
  }
  .energy-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
  }
  .energy-row {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 0;
    border: 0;
    background: none;
    color: var(--primary-text-color);
    font: inherit;
    text-align: left;
  }
  button.energy-row {
    cursor: pointer;
  }
  .energy-row:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
  .energy-line {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    font-size: 13px;
  }
  .energy-value {
    font-weight: 500;
    white-space: nowrap;
  }
  .bar-fill.energy-recovered {
    background: var(--primary-color);
  }
  .bar-fill.energy-power {
    background: var(--kwl-power);
  }
  .bar-fill.energy-heating {
    background: var(--kwl-heating);
  }
`;
