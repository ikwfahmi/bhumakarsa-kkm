import { test } from "node:test";
import assert from "node:assert/strict";
import { createRun, jumpRun, stepRun } from "../src/components/interactive/runner-engine";

test("runner cannot jump twice before landing", () => {
  const run = createRun();
  run.phase = "running";
  jumpRun(run);
  stepRun(run, .02);
  const velocity = run.velocity;
  jumpRun(run);
  assert.equal(run.velocity, velocity);
  for (let frame = 0; frame < 60; frame++) stepRun(run, 1 / 60);
  assert.equal(run.height, 0);
  jumpRun(run);
  assert.ok(run.velocity > 0);
});

test("ground collision ends the run while a jump clears the same rock", () => {
  const run = createRun();
  run.phase = "running";
  run.items = [{ x: 116, height: 0, kind: "rock", taken: false }];
  stepRun(run, .01);
  assert.equal(run.phase, "over");
  const airborne = createRun();
  airborne.phase = "running";
  airborne.height = 90;
  airborne.items = [{ x: 116, height: 0, kind: "rock", taken: false }];
  stepRun(airborne, .01);
  assert.equal(airborne.phase, "running");
});

test("a seed scores once and paused time changes nothing", () => {
  const run = createRun();
  run.phase = "running";
  run.items = [{ x: 116, height: 20, kind: "seed", taken: false }];
  stepRun(run, .01);
  stepRun(run, .01);
  assert.equal(run.seeds, 1);
  assert.ok(run.score >= 25);
  run.phase = "paused";
  const before = structuredClone(run);
  stepRun(run, 10);
  assert.deepEqual(run, before);
  assert.equal(createRun().score, 0);
  assert.equal(createRun().phase, "ready");
});

test("long frame stalls cannot teleport the player through the course", () => {
  const run = createRun();
  run.phase = "running";
  stepRun(run, 60);
  assert.ok(run.distance < 20);
  assert.ok(Number.isFinite(run.height));
});
