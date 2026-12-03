// The unit's own power meter: the COP, the power and performance factor
// tiles, today's energy and the filter resistance.

import assert from "node:assert/strict";
import { after, test } from "node:test";

import { closeBrowser, openCard } from "./harness.mjs";

after(closeBrowser);

const tile = (view, label) =>
  view.card.locator(".tile").filter({ has: view.page.locator(".tile-label", { hasText: label }) });

test("the meter adds COP, power and the annual performance factor", async () => {
  const view = await openCard({ meter: true });
  assert.equal(await view.card.locator(".tile").count(), 6);
  assert.match(await tile(view, /^\s*Heat recovery/).textContent(), /903 W\s*COP 23\.8/);
  assert.match(await tile(view, /^\s*Power/).textContent(), /38 W\s*0\.24 Wh\/m³/);
  // Today's factor comes from the integration (attribute "today").
  assert.match(await tile(view, /^\s*Annual performance factor/).textContent(), /17\.8\s*2026 · today 18\.8/);

  await tile(view, /^\s*Power/).click();
  assert.deepEqual(await view.moreInfo(), ["sensor.kwl_power"]);
  assert.deepEqual(view.errors, []);
  await view.close();
});

test("today's energy: recovered heat against the ventilation energy", async () => {
  const view = await openCard({ meter: true });
  const energy = view.card.locator(".energy");
  assert.match(await energy.textContent(), /Energy today\s*Factor 18\.8/);
  assert.equal(await energy.locator(".energy-row").count(), 2, "no heating row at 0 kWh");
  assert.match(await energy.textContent(), /Heat recovered\s*12\.4 kWh/);
  assert.match(await energy.textContent(), /Electricity ventilation\s*0\.66 kWh/);
  const widths = await energy.locator(".bar-fill").evaluateAll((bars) => bars.map((bar) => bar.style.width));
  assert.equal(widths[0], "100%");
  assert.ok(parseFloat(widths[1]) < 10);

  const ids = (await view.wsCalls()).map((call) => call.statistic_id);
  assert.deepEqual(ids, [
    "sensor.maico_heat_recovery_energy",
    "sensor.maico_ventilation_energy",
    "sensor.maico_heating_energy",
  ]);
  await energy.locator(".energy-row").nth(1).click();
  assert.deepEqual(await view.moreInfo(), ["sensor.maico_ventilation_energy"]);
  await view.close();
});

test("on the meter's first day the statistics do not give today's factor", async () => {
  // Recovered heat counted since midnight, ventilation energy only since the
  // meter was set up: 12.4 / 0.07 would be 177.
  const view = await openCard({ meter: true, meterEnergy: { ventilation_energy: 0.07, heating_energy: 0 } });
  assert.match(await view.card.locator(".energy").textContent(), /Factor 18\.8/);
  assert.match(await tile(view, /^\s*Annual performance factor/).textContent(), /today 18\.8/);
  await view.close();
});

test("a heater on: heating row and the paused SPI in orange", async () => {
  const view = await openCard({
    meter: true,
    meterEnergy: { ventilation_energy: 0.66, heating_energy: 2.4 },
    states: {
      specific_fan_power: { state: "unknown", attributes: { power_entity: "sensor.kwl_power", heating: true } },
      coefficient_of_performance: { state: "unknown" },
    },
  });
  assert.equal(await view.card.locator(".energy-row").count(), 3);
  assert.match(await view.card.locator(".energy").textContent(), /Electricity heating\s*2\.4 kWh/);
  const power = tile(view, /^\s*Power/);
  assert.match(await power.textContent(), /A heater is on: SPI and COP paused/);
  assert.equal(await power.locator(".tile-sub.stale").count(), 1);
  assert.doesNotMatch(await tile(view, /^\s*Heat recovery/).textContent(), /COP/);
  await view.close();
});

test("the filter resistance below the filter bar", async () => {
  const view = await openCard({ meter: true, language: "de" });
  const hint = view.card.locator(".hint-button");
  assert.equal((await hint.textContent()).trim(), "Luftwiderstand +6 % seit 02.10.2025");
  await hint.click();
  assert.deepEqual(await view.moreInfo(), ["sensor.maico_filter_resistance"]);
  await view.close();
});

test("without a meter nothing of it shows", async () => {
  const view = await openCard();
  assert.equal(await view.card.locator(".tile").count(), 4);
  assert.equal(await view.card.locator(".energy").count(), 0);
  assert.equal(await view.card.locator(".hint-button").count(), 0);
  assert.equal((await view.wsCalls()).length, 1);
  await view.close();
});
