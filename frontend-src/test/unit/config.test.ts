import assert from "node:assert/strict";
import { test } from "node:test";

import { checkedConfig, hidden } from "../../src/config.ts";
import type { MaicoKwlCardConfig } from "../../src/types.ts";

const TYPE = "custom:maico-kwl-card";
const config = (extra: Record<string, unknown>) => ({ type: TYPE, ...extra }) as MaicoKwlCardConfig;

test("hide_controls takes a list of known controls", () => {
  assert.deepEqual(checkedConfig(config({ hide_controls: ["mode", "level"] })).hide_controls, ["mode", "level"]);
  assert.deepEqual([...hidden(config({ hide_controls: ["season"] })).controls], ["season"]);
  assert.deepEqual([...hidden(config({})).controls], []);
  assert.deepEqual([...hidden(undefined).controls], []);
});

test("hide_controls refuses unknown controls and other types", () => {
  for (const value of [["filters"], "boost", { mode: true }, [1]]) {
    assert.throws(
      () => checkedConfig(config({ hide_controls: value })),
      /hide_controls must be a list of mode, boost, season, level/,
      JSON.stringify(value),
    );
  }
});

test("disable_more_info is true or false", () => {
  assert.equal(checkedConfig(config({ disable_more_info: true })).disable_more_info, true);
  assert.equal(checkedConfig(config({ disable_more_info: false })).disable_more_info, false);
  assert.throws(() => checkedConfig(config({ disable_more_info: "yes" })), /disable_more_info must be true or false/);
});

test("hide_levels and hide_modes take known levels and modes", () => {
  const result = hidden(config({ hide_levels: ["off", "humidity_protection"], hide_modes: ["manual"] }));
  assert.deepEqual([...result.levels], ["off", "humidity_protection"]);
  assert.deepEqual([...result.modes], ["manual"]);
  assert.throws(() => checkedConfig(config({ hide_levels: ["boost"] })), /hide_levels must be a list of off, humidity_protection/);
  assert.throws(() => checkedConfig(config({ hide_modes: "manual" })), /hide_modes must be a list of off, manual, auto_time/);
});
