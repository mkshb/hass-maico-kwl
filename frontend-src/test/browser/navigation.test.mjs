// Taps and keys that open entities, and the notices and faults in the header.

import assert from "node:assert/strict";
import { after, test } from "node:test";

import { ENGINE, closeBrowser, openCard } from "./harness.mjs";

after(closeBrowser);

/**
 * Tap the middle of an element with the mouse, as a finger would. Playwright's
 * own click aims SVG text differently from the browser's hit testing in WebKit.
 */
async function tap(view, locator) {
  const box = await locator.evaluate((node) => {
    const r = node.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  await view.page.mouse.click(box.x, box.y);
}

test("every value opens its entity, bus values their source", async () => {
  const view = await openCard();
  const svgButton = (label) => view.card.locator(`.schematic [role="button"][aria-label^="${label}"]`);
  await tap(view, svgButton("Outdoor air").locator(".value"));
  await tap(view, svgButton("Heat recovery").locator(".value"));
  await tap(view, svgButton("Bypass closed").locator(".bypass-label"));
  // A point 8 units beside the thin bypass line, which only its wider tap
  // area catches.
  const beside = await view.card.evaluate((el) => {
    const svg = el.shadowRoot.querySelector(".schematic");
    const point = new DOMPoint(210, 30).matrixTransform(svg.getScreenCTM());
    return { x: point.x, y: point.y };
  });
  await view.page.mouse.click(beside.x, beside.y);
  // Between the rotor and its text: the fan's tap area.
  await tap(view, svgButton("1,690 rpm").locator(".hit-box"));
  const tile = (label) =>
    view.card.locator(".tile").filter({ has: view.page.locator(".tile-label", { hasText: new RegExp(`^\\s*${label}`) }) });
  await tile("Room").click();
  await tile("Heat recovery").click();
  await view.card.locator(".filter").click();
  assert.deepEqual(await view.moreInfo(), [
    "sensor.maico_temp_air_intake",
    "sensor.maico_heat_recovery_efficiency",
    "sensor.maico_summer_bypass_open",
    "sensor.maico_summer_bypass_open",
    "sensor.maico_fan_speed_supply",
    "sensor.living_room_temperature",
    "sensor.maico_heat_recovery_power",
    "sensor.maico_filter_remaining_device",
  ]);
  await view.close();
});

test("the diagram works with the keyboard", async () => {
  const view = await openCard();
  const buttons = view.card.locator('.schematic [role="button"]');
  const count = await buttons.count();
  assert.ok(count >= 8, `${count} buttons in the diagram`);
  for (let i = 0; i < count; i++) {
    assert.equal(await buttons.nth(i).getAttribute("tabindex"), "0");
  }
  await buttons.first().focus();
  await view.page.keyboard.press("Enter");
  await buttons.nth(1).focus();
  await view.page.keyboard.press(" ");
  assert.equal((await view.moreInfo()).length, 2);
  await view.close();
});

test("notices: the bypass does not count, the list opens on a tap", async () => {
  let view = await openCard({ states: { notice_code: { state: "16", attributes: { active: ["bypass_active"] } } } });
  assert.equal(await view.card.locator(".chip").count(), 0);
  await view.close();

  view = await openCard({
    states: { notice_code: { state: "528", attributes: { active: ["bypass_active", "device_filter_dirty"] } } },
  });
  const chip = view.card.locator(".chip");
  assert.equal((await chip.textContent()).trim(), "1 notice");
  assert.equal(await chip.getAttribute("aria-expanded"), "false");
  await chip.click();
  assert.equal(await chip.getAttribute("aria-expanded"), "true");
  assert.deepEqual(await view.card.locator(".messages button").allTextContents().then((t) => t.map((s) => s.trim())), [
    "Device filter dirty",
  ]);
  await view.card.locator(".messages button").click();
  assert.deepEqual(await view.moreInfo(), ["sensor.maico_notice_code"]);
  await view.close();
});

test("a fault turns the chip red and comes first", async () => {
  const view = await openCard({
    states: {
      fault_code: { state: "1", attributes: { active: ["supply_fan"] } },
      notice_code: { state: "512", attributes: { active: ["device_filter_dirty"] } },
    },
  });
  const chip = view.card.locator(".chip.fault");
  assert.equal((await chip.textContent()).trim(), "Fault");
  await chip.click();
  assert.deepEqual(
    (await view.card.locator(".messages button").allTextContents()).map((s) => s.trim()),
    ["Supply air fan", "Device filter dirty"],
  );
  await view.close();
});

test("screen readers reach the diagram's buttons", async () => {
  const view = await openCard();
  const svg = view.card.locator(".schematic");
  // An img would make its buttons presentational under ARIA.
  assert.equal(await svg.getAttribute("role"), "group");
  assert.ok(await svg.getAttribute("aria-label"));
  if (ENGINE === "chromium") {
    // The tree screen readers get, straight from the browser.
    const cdp = await view.page.context().newCDPSession(view.page);
    const { nodes } = await cdp.send("Accessibility.getFullAXTree");
    const names = nodes.filter((n) => n.role?.value === "button" && !n.ignored).map((n) => n.name?.value);
    for (const name of ["Outdoor air 2.0 °C", "Bypass closed", "Heat recovery 81 %", "1,690 rpm 160 m³/h"]) {
      assert.ok(names.includes(name), `${name} is a button`);
    }
  }
  await view.close();
});

test("disable_more_info: values only show, no tap opens a dialog", async () => {
  const view = await openCard({
    meter: true,
    config: { disable_more_info: true },
    states: { notice_code: { state: "512", attributes: { active: ["device_filter_dirty"] } } },
  });
  const { card } = view;
  // Nothing in the diagram, the tiles, energy rows, filters or the season is a button.
  assert.equal(await card.locator('.schematic [role="button"], .schematic [tabindex]').count(), 0);
  assert.equal(await card.locator("button.tile, button.energy-row, button.filter").count(), 0);
  assert.ok((await card.locator("div.tile").count()) >= 4);
  assert.ok((await card.locator("div.energy-row").count()) >= 2);
  assert.equal(await card.getByRole("button", { name: "Winter" }).count(), 0);
  assert.equal(await card.getByRole("img", { name: "Winter" }).count(), 1);
  await tap(view, card.locator(".schematic .value").first());
  await card.locator(".tile").first().click();
  await card.locator(".energy-row").first().click();
  await card.locator(".filter").click();
  await card.getByRole("img", { name: "Winter" }).click();
  // The messages still open, but as text.
  await card.locator(".chip").click();
  assert.equal(await card.locator(".messages button").count(), 0);
  await card.locator(".messages div").click();
  assert.deepEqual(await view.moreInfo(), []);
  // The controls still work.
  await card.getByRole("button", { name: "Boost" }).click();
  assert.equal((await view.serviceCalls()).length, 1);
  await view.close();
});

test("disable_more_info keeps the layout", async () => {
  const sizes = [];
  for (const config of [{}, { disable_more_info: true }]) {
    const view = await openCard({ meter: true, config });
    sizes.push(
      await view.card.evaluate((el) =>
        [...el.shadowRoot.querySelectorAll(".tile, .energy-row, .filter, .mode-row > *")].map((node) => {
          const r = node.getBoundingClientRect();
          return [r.x, r.y, r.width, r.height].map(Math.round).join();
        }),
      ),
    );
    await view.close();
  }
  assert.deepEqual(sizes[1], sizes[0]);
});
