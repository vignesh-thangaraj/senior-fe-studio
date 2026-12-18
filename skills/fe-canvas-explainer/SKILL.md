---
name: fe-canvas-explainer
description: Build zero-CDN Predict-Run-Explain HTML5 Canvas visualizers (explainer/index.html) and animated inline SVGs (assets/explainer.svg) illustrating Angular vs React rendering, RxJS vs TanStack Query races, browser frames, auth 401 queues, and SSE streaming.
example-prompt: "Build the Predict-Run-Explain Canvas explainer/index.html and assets/explainer.svg for 06-http-server-state-cancellation"
---

# Senior FE Predict-Run-Explain Canvas & Inline SVG Craft

Build deterministic, zero-CDN HTML5 `<canvas>` mechanism visualizers (`explainer/index.html`) and zero-`<script>` animated SVGs (`assets/explainer.svg`) so Vignesh can visually compare **Angular vs React behavior** on custom inputs before fixing the real workbench apps.

## 1. Mandatory Anatomy of `explainer/index.html`

1. **Custom Input Controls + 3 Distinct Presets (`data-preset`):**
   - Expose every key variable from `simulationSpec` (e.g., request #1 delay vs #2 delay, Angular Default vs OnPush/Signals vs React Fiber, `401` parallel request count, SSE chunk size, row count).
   - Provide **Typical**, **Worst Case** (explicitly naming the stressed metric), and **Edge Case** (boundary/misconception trap) presets.
2. **Predict-Before-Reveal Guided Prompt:**
   - Display `Change / Hold Constant / Inspect`, allow typing a 1-line prediction, and evaluate it against the observed trace summary.
3. **Split Visual Workspace (HiDPI `<canvas>` + Synchronized Code & State Panel):**
   - Left `<canvas>` dynamically draws the learner's custom inputs (timeline marbles, component trees, frame budgets, injector trees, or SSE frames) with `>= 12px` readable labels.
   - Right panel shows clean **Angular vs React** (or mechanism) executing code with the active line highlighted + live key-value State Inspector.
4. **Reversible Animation Transport Bar:**
   - `▶ Play / ⏸ Pause` (`requestAnimationFrame` or clean interval loop), `⏮ Step`, `⏭ Step`, `↻ Replay`, `<input type="range">` timeline scrubber, step counter, and `Speed` (`0.5x`, `1x`, `2x`).
   - Stepping backward or scrubbing to any frame MUST keep canvas, code line, state inspector, and narrator 100% consistent.
5. **Reinforcement & Local Self-Assessment:**
   - Never hide the playground behind `<main hidden>`.
   - Include 3–4 misconception/invariant checks, 3-level progressive hints (`<details>`), a Blank-Sheet trade-off defense textarea (`fe_notes_<ID>`), and a **5-tier local self-assessment** (`Recognize / Explain / Predict / Build & Debug / Transfer`) stored under `fe_self_assess_<ID>` separately from automated tests.

## 2. Inline Animated SVG (`assets/explainer.svg`)

- Pure CSS `@keyframes` or SMIL `<animate>`, **zero `<script>`**, zero external URLs, dark card `#0f172a`, 3–15 KB, showing a clear before-vs-after change over time inline in GitHub `README.md`.

## 3. Hard Technical Constraints

- Zero external `<script>`, `<link>`, `<img>`, or `@import` CDN URLs.
- Light / Dark theme toggle (`data-theme="dark" | "light"`), responsive `360px`–`1200px`.
- Every inline `<script>` MUST parse cleanly under Node `vm.Script`.
