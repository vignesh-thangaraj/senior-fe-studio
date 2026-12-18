---
name: fe-studio-builder
description: Build and publish any topic (FE-01 through FE-16) in Vignesh's Senior Frontend Engineering Studio (Angular v19+ and React 19 paired against one shared NestJS Chaos API and shared Playwright E2E) inside uniform topics/<NN-topicname>/ folders.
example-prompt: "Build FE-06 (HTTP, Server State & Request Cancellation) in senior-fe-studio and push to GitHub"
---

# Senior FE Studio — Paired Angular + React Topic Builder (`v1.0`)

Build and publish one topic (`01` – `16`) of Vignesh's **Frozen Senior Frontend Curriculum (`docs/curriculum.fe.v1.json`)** into `https://github.com/vignesh-thangaraj/senior-fe-studio`, following **`AGENTS.md`** and **`docs/learning-quality/README.md`**.

> **Strict Isolation:** Operate ONLY inside `/data/OpenBot/Shared/senior-fe-studio`. Never touch `daily-coding-challenges`, `first-principles-learning-lab`, or `/data/.codex/skills`.

---

## 0. Read Full Entry & Build Coverage Map First

1. Run `git pull --ff-only` and inspect the full topic entry via `node scripts/next-topic.mjs <01|FE-01|--next>`.
2. Preserve exact metadata: `id`, `number`, `slug`, `priority`, `week`, `title`, `sharedFoundation`, `angularDepth`, `reactDepth`, `proofOfDepth`, `simulationSpec`, `labSpec`.
3. Map every shared, Angular, and React requirement to a reproducible failure, interactive visual control, starter code bug/TODO, verified reference fix, and shared Playwright E2E assertion.

---

## 1. Scaffold the Uniform Topic Folder

```bash
cd /data/OpenBot/Shared/senior-fe-studio
node scripts/next-topic.mjs "<01|FE-01|--next>" --scaffold
```

This creates `topics/<NN-topicname>/` containing EVERY file for the topic side-by-side (zero files scattered across `apps/`).

---

## 2. Build All 3 Zones Inside `topics/<NN-topicname>/`

### Zone 1 — Dual-Framework Guide (`README.md` + `assets/explainer.svg`)
Write ONE cohesive Notion-style `README.md` covering all 6 required sections:
1. **`## 1. Production Failure & Core Question`** — Concrete failure scenario, `question` posed as a prediction, and prerequisite link.
2. **`## 2. Shared JS & Browser Mechanism`** — Framework-agnostic mechanism (`sharedFoundation`) explaining *why* the failure happens beneath both frameworks.
3. **`## 3. Angular vs React Decision Matrix`** — Crisp side-by-side comparison of `angularDepth` vs `reactDepth`, explicit trade-offs, and a ```` ```mermaid ```` diagram showing how both frontends hit the shared NestJS API.
4. **`## 4. Predict-First Experiments`** — 3 reproducible scenarios (**Typical**, **Worst Case**, **Edge Case**) with collapsible `<details>` reveals explaining what changes, what stays constant, and what to observe in `explainer/index.html` and the live workbench.
5. **`## 5. Paired Code Lab Walkthrough`** — Exact reading & execution order across `angular/`, `react/`, `e2e/contract.spec.ts`, and `DECISION_LOG.md`, noting the exact NestJS Chaos API endpoint/flags used (`?delayMs`, `?failStatus`, `422`, `403`, `409`, `401`, SSE).
6. **`## 6. Misconceptions, Transfer Challenge & Official References`** — 3–5 plausible misconceptions (predict → counterexample), 1 unfamiliar transfer question, and canonical `angular.dev` / `react.dev` / TanStack / React Router / Testing Library references.

### Zone 2 — Predict-Run-Explain Canvas Visualizer (`explainer/index.html`)
Follow `skills/fe-canvas-explainer/SKILL.md`:
- Zero-CDN single-file HTML5 `<canvas>` studio with editable custom inputs, Typical/Worst/Edge presets, Predict-Before-Reveal bar, `▶ Play / ⏸ Pause / ⏮ / ⏭ / Reversible Scrubber / Speed`, synchronized live code highlight + state inspector, and separate local 5-tier self-assessment (`fe_self_assess_<ID>`). Never hide behind `<main hidden>`.

### Zone 3 — Paired Angular + React Code, Shared Playwright Contract & Decision Log
- **`angular/lab.component.ts`:** Standalone Angular v19+ component exporting `LabComponent` (auto-mounted at `http://localhost:4200/topics/<NN-slug>`). **Must start unspoiled** — reproducing the target failure or containing clear TODO stubs without leaking the solution!
- **`angular/lab.spec.ts`:** Focused Angular Vitest/TestBed regression test verifying the fix.
- **`angular/reference/lab.component.ts`:** Clean, verified Angular reference implementation exporting `LabComponent`.
- **`react/LabPage.tsx`:** React 19 component with `export default function LabPage()` (auto-mounted at `http://localhost:5173/topics/<NN-slug>`), exposing the **EXACT same `data-testid` attributes** as Angular and reproducing the mirrored failure/TODO!
- **`react/LabPage.test.tsx`:** Focused React Testing Library regression test verifying the fix.
- **`react/reference/LabPage.tsx`:** Clean, verified React reference implementation.
- **`e2e/contract.spec.ts`:** ONE shared Playwright E2E contract test targeting `/topics/<NN-slug>` using ONLY the shared `data-testid` hooks so `npm run e2e:angular` and `npm run e2e:react` both execute the exact same user contract against NestJS `:3000`!
- **`DECISION_LOG.md`:** Side-by-side decision prompts (state ownership, cancellation/retry trade-off, alternative defense), **3-level progressive hints (`<details>`)**, and an unfamiliar transfer check.

---

## 3. Validate, Sync Auto-Routes, Publish & Reply

Run from repo root (fast zero-install check on `coding-pi` — do NOT run heavy `npm install` or Chromium Playwright inside the Pi container):
```bash
npm run validate
node scripts/publish-topic.mjs topics/<NN-topicname>
```

Reply concisely with:
- **Scope Changed:** topic folder created + auto-updated route registries & portal
- **Live Interactive Explainer (GitHub Pages):** `https://vignesh-thangaraj.github.io/senior-fe-studio/topics/<NN-topicname>/explainer/`
- **Topic Guide (`README.md`):** `https://github.com/vignesh-thangaraj/senior-fe-studio/tree/main/topics/<NN-topicname>`
- **Failure Reproduced & Angular vs React Contrast:** 3–5 crisp bullets
- **Checks Actually Run:** `npm run validate` and `publish-topic.mjs` (explicitly noting full Angular/React/Playwright execution runs locally on Mac & CI)
- **Local Mac Workbench Commands:**
  ```bash
  git pull
  npm run dev:all          # NestJS :3000 + Angular :4200 + React :5173
  npm run test:angular     # Angular regression test
  npm run test:react       # React Testing Library regression test
  npm run e2e:both         # Shared Playwright contract on BOTH apps
  ```
