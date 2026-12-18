# Senior Frontend Course Generation Standard (`Angular + React`)

This guide defines **how** every topic (`01` – `16`) in `senior-fe-studio` is taught, implemented side-by-side in Angular and React, visualized, and verified. The frozen curriculum ([../curriculum.fe.v1.json](../curriculum.fe.v1.json)) defines **what to teach**.

**Status** — Active standard enforced by `AGENTS.md`, `AGENT_SETUP.md`, `skills/fe-*`, `templates/`, `scripts/next-topic.mjs`, `scripts/sync-routes.mjs`, and `scripts/validate-topic.mjs`.

## 1. Core Pedagogical Contract (Proof of Depth)

Teach a working Senior Full-Stack Engineer who already ships TypeScript/Angular/NestJS production apps and wants **deep dual-framework judgment** across Angular and React. Never write beginner syntax tutorials.

Every topic MUST satisfy the 4-part Proof of Depth loop:
1. **Reproduce a concrete failure** (stale UI, out-of-order race, leaked subscription, stale closure, index-key state corruption, `422` lost draft, `401` refresh stampede, layout thrash, or `409` HITL conflict).
2. **Explain the mechanism** in BOTH Angular and React (separating shared JS/Browser physics from framework-specific scheduling/reactivity).
3. **Verify the fix with tests** (focused Angular unit test + React Testing Library test + ONE shared Playwright E2E contract running identically on `:4200` and `:5173`).
4. **Defend an alternative trade-off** inside `DECISION_LOG.md` without notes.

## 2. Coverage Map (Build Before Writing Code)

Read the full entry in `docs/curriculum.fe.v1.json` first and verify every requirement maps cleanly:

| Curriculum Field | Required Artifact | Verification |
|---|---|---|
| `sharedFoundation` | Section 1–3 of `README.md` + `explainer/index.html` | Predict-First experiment + interactive trace |
| `angularDepth` | `angular/lab.component.ts`, `angular/lab.spec.ts`, `angular/reference/` | Clean starter reproducing failure + verified fix + unit test |
| `reactDepth` | `react/LabPage.tsx`, `react/LabPage.test.tsx`, `react/reference/` | Identical contract & `data-testid`s + verified fix + RTL test |
| `proofOfDepth` | `e2e/contract.spec.ts` + `DECISION_LOG.md` | Shared Playwright E2E passes identically on Angular & React |
| `simulationSpec` | `explainer/index.html` + `assets/explainer.svg` | Custom inputs + Typical/Worst/Edge presets + reversible playback |

## 3. Uniform Folder Rules (`topics/<NN-topicname>/`)

- **Zone 1 (`README.md` + `assets/explainer.svg`):** Single cohesive Notion-style guide covering: (1) Production Failure & Core Question, (2) Shared JS/Browser Mechanism, (3) Angular vs React Decision Matrix + Mermaid diagram, (4) 3 Predict-First `<details>` Experiments (Typical, Worst, Edge), (5) Paired Lab Walkthrough (`angular/`, `react/`, `e2e/`), (6) 3–5 Misconceptions, Unfamiliar Transfer Prompt, and Official References (`angular.dev`, `react.dev`, TanStack, React Router, Testing Library).
- **Zone 2 (`explainer/index.html`):** Zero-CDN HTML5 `<canvas>` studio with editable inputs, Typical/Worst/Edge presets, Predict-Before-Reveal bar, `▶ Play / ⏸ Pause / ⏮ / ⏭ / Reversible Scrubber / Speed`, synchronized executing code highlight + live state inspector, and a **5-tier local self-assessment** (`Recognize / Explain / Predict / Build & Debug / Transfer`) saved per topic (`fe_self_assess_<ID>`) separately from automated tests. Never hide behind `<main hidden>`.
- **Zone 3 (`angular/`, `react/`, `e2e/`, `DECISION_LOG.md`):**
  - Both starters (`angular/lab.component.ts` exporting `LabComponent`, `react/LabPage.tsx` default export) mount automatically at `/topics/<NN-topicname>` via `scripts/sync-routes.mjs`.
  - Use identical `data-testid` attributes in Angular and React so `e2e/contract.spec.ts` verifies both frameworks identically against the shared NestJS API (`http://localhost:3000/api`).
  - Keep starters unspoiled (reproducing the failure or clean TODOs); place verified solutions strictly inside `angular/reference/` and `react/reference/`.
  - Provide 3-level progressive hints (`<details>`: Level 1 Conceptual Question → Level 2 Relevant Invariant → Level 3 Partial Walkthrough) inside `DECISION_LOG.md`.

## 4. Verification Split (Pi vs Mac/CI)

- **On `coding-pi` (`openbot`):** Run `npm run validate` and `node scripts/publish-topic.mjs topics/<NN-slug>` (zero-install, < 5s: checks curriculum parity, exports/contracts, `README.md` sections, animated SVG, `explainer/index.html` JS syntax via `vm.Script` + presets/Predict/Self-Assessment, route auto-generation, and portal consistency).
- **On Mac & GitHub Actions CI:** Run `npm run dev:all`, `npm run test:api`, `npm run test:angular`, `npm run test:react`, and `npm run e2e:both` to prove live behavioral execution across NestJS, Angular, React, and Playwright!
