import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { probe } from "../probe.ts";

test("the browser probe samples too early unless the producer settles first", async () => {
  // Node has real promises and timers. Hold rAF until both have finished.
  let frame;
  globalThis.requestAnimationFrame = callback => { frame = callback; return 1; };
  globalThis.cancelAnimationFrame = () => {};
  try {
    for (const fixed of [false, true]) {
      let trace;
      const stop = probe(line => { trace = line; }, fixed ? timer => timer : () => Promise.resolve());
      await new Promise(resolve => setTimeout(resolve, 0));
      frame();
      assert.equal(trace, fixed
        ? "stack → promise → timer → ready → frame"
        : "stack → promise → early → timer → frame");
      stop();
    }
  } finally {
    delete globalThis.requestAnimationFrame;
    delete globalThis.cancelAnimationFrame;
  }
});

const html = readFileSync(new URL("../explainer/index.html", import.meta.url), "utf8");
const engine = html.split("<script>")[1].split("const $ =")[0];
const { presets, simulate, parse } = vm.runInNewContext(engine + "\n({ presets, simulate, parse })");
test("the timer and frame may swap but the promise stays ahead", () => {
  const program = parse(presets.typical[0]);
  assert.equal(simulate(program, "frame").at(-1).log.join(""), "ACDB");
  assert.equal(simulate(program, "timer").at(-1).log.join(""), "ACBD");
});
test("a long checkpoint delays rendering without mutating earlier snapshots", () => {
  const steps = simulate(parse(presets.worst[0]), "frame");
  assert.equal(steps.find(s => s.frames === 1).count, 7);
  assert.equal(steps.at(-1).log.join(""), "ABICDEGHFT");
  assert.equal(steps[0].log.length, 0);
  assert.equal(steps.find(s => s.micro.length).micro.join(""), "B");
});
test("frame callbacks registered inside a frame wait for the next batch", () => {
  const steps = simulate(parse(presets.edge[0]), "frame");
  assert.equal(steps.at(-1).log.join(""), "ABDCEF");
  assert.equal(steps.find(s => s.log.includes("D")).frames, 1);
  assert.equal(steps.find(s => s.log.includes("C")).frames, 2);
});
test("custom snippets accept nested work and reject ambiguous labels or arbitrary code", () => {
  assert.equal(simulate(parse("timer A > micro B\npromise C"), "timer").at(-1).log.join(""), "CAB");
  assert.throws(() => parse("frame A\ntimer A"));
  assert.throws(() => parse("alert(1)"));
});
