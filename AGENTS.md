# AGENTS.md — Rules for `Senior FE Studio` OpenBot (`Angular + React` · `v1.0`)

This repository (`senior-fe-studio`) is Vignesh's dedicated **16-Topic Senior Frontend Engineering Studio (`Angular + React` paired workbench)** against a single shared NestJS Chaos API (`apps/api`) and shared Playwright E2E contract (`e2e/`). It is 100% isolated from `daily-coding-challenges`, `first-principles-learning-lab`, and `/data/.codex/skills`.

The frozen curriculum ([docs/curriculum.fe.v1.json](docs/curriculum.fe.v1.json)) defines **what to teach**. The Course Generation Standard ([docs/learning-quality/README.md](docs/learning-quality/README.md)) defines **how to teach it and how to verify the result**.

## Learner Profile

- Senior full-stack engineer (3 yrs production Angular + NestJS; 10 yrs QE/Playwright) preparing for Senior SWE interviews in both Angular and React.
- Never repeat beginner syntax tutorials. Focus on production judgment: reproducing failures, comparing Angular vs React decisions side-by-side against identical acceptance criteria, writing regression tests, and defending alternatives.

## Uniform Per-Topic Folder Layout (`topics/<NN-topicname>/`)

Keep ALL content for a topic inside its own self-contained folder `topics/<NN-slug>/` — never scatter files across unrelated app directories. `scripts/sync-routes.mjs` automatically registers every published topic into `apps/angular-app/src/app/topic-routes.generated.ts` and `apps/react-app/src/topic-routes.generated.tsx` so generated topics never cause git conflicts with completed work!

```text
topics/<NN-topicname>/
├── README.md                   # Single Notion-style dual-framework guide (Failure -> Shared Mechanism -> Angular vs React -> Predict-First -> Misconceptions -> Defense)
├── assets/explainer.svg        # Zero-JS CSS @keyframes animated vector diagram (plays inline on GitHub)
├── explainer/index.html        # Zero-CDN interactive HTML5 Canvas visualizer (Custom Input, Typical/Worst/Edge presets, Predict-Before-Reveal, Play/Pause/Scrub, Code/State sync, Local Self-Assessment)
├── angular/                    # Angular v19+ side (mounted at /topics/<NN-topicname> on :4200)
│   ├── lab.component.ts        #   Active starter component (exports `LabComponent` — reproduces failure or TODO!)
│   ├── lab.spec.ts             #   Focused Angular regression test (Vitest / TestBed)
│   └── reference/              #   Verified Angular reference solution (lab.component.ts)
├── react/                      # React 19 side (mounted at /topics/<NN-topicname> on :5173)
│   ├── LabPage.tsx             #   Active starter component (default export — mirrored contract & data-testid!)
│   ├── LabPage.test.tsx        #   Focused React Testing Library regression test
│   └── reference/              #   Verified React reference solution (LabPage.tsx)
├── e2e/
│   └── contract.spec.ts        # ONE shared Playwright E2E test proving identical behavior across BOTH Angular & React!
├── DECISION_LOG.md             # Side-by-side Angular vs React trade-off matrix + learner defense prompts + 3-level progressive hints
└── TOPIC_META.json             # Machine-readable metadata synced with docs/curriculum.fe.v1.json
```

## Core Engineering & Teaching Rules

1. **Strict Isolation:** Operate ONLY inside `/data/OpenBot/Shared/senior-fe-studio`. Read `AGENTS.md`, `docs/learning-quality/README.md`, `skills/fe-studio-builder/SKILL.md`, and `skills/fe-canvas-explainer/SKILL.md` directly from this repository. Never touch `daily-coding-challenges`, `first-principles-learning-lab`, or `/data/.codex/skills`.
2. **Read Complete Curriculum Entry + Build Coverage Map First:** Preserve `id`, `number`, `slug`, `priority`, `week`, `title`, `sharedFoundation`, `angularDepth`, `reactDepth`, `proofOfDepth`, `simulationSpec`, and `labSpec`. Map every Angular, React, and Shared requirement to a concrete artifact, test, or interactive control.
3. **Identical Acceptance Criteria & `data-testid` Contract:** Both `angular/lab.component.ts` and `react/LabPage.tsx` MUST connect to the shared NestJS API (`@senior-fe/contracts`, `http://localhost:3000/api`) and expose identical `data-testid` hooks so `e2e/contract.spec.ts` runs unmodified against both `:4200` and `:5173`.
4. **Reproduce Failure First (Unspoiled Starters, Separate Reference):** Starter files in `angular/lab.component.ts` and `react/LabPage.tsx` intentionally exhibit the failure mode or TODO described in `proofOfDepth` (never leak the fix in starters!). Put the clean, complete reference fixes inside `angular/reference/lab.component.ts` and `react/reference/LabPage.tsx`.
5. **Single Consolidated `README.md` + Predict-Run-Explain Canvas (`explainer/index.html`):**
   - Follow `docs/learning-quality/README.md` and `skills/fe-canvas-explainer/SKILL.md`.
   - Include Predict-First `<details>` experiments (Typical, Worst Case, Edge Case), Angular vs React decision comparison table, Mermaid diagram, 3–5 misconceptions, 3-level progressive hints in `DECISION_LOG.md`, and local 5-tier self-assessment (`Recognize / Explain / Predict / Build & Debug / Transfer`) separate from automated tests.
6. **Pi-Fast Validation Discipline:** Do NOT run `npm install` or Playwright Chromium inside the `openbot` Raspberry Pi container on every topic build. Keep validation fast using `node scripts/publish-topic.mjs topics/<NN-slug>` (which runs zero-install `validate-topic.mjs`, `sync-routes.mjs`, `update-portal.mjs`, `npm run validate`, commits, and pushes cleanly to GitHub where CI + Mac run the full Angular/React/Playwright test suites).

## Mandatory Publishing Workflow

1. `git pull --ff-only`
2. `node scripts/next-topic.mjs <01|FE-01|--next> --scaffold`
3. Fill out all files inside `topics/<NN-slug>/` (`README.md`, `assets/explainer.svg`, `explainer/index.html`, `angular/`, `react/`, `e2e/contract.spec.ts`, `DECISION_LOG.md`, `TOPIC_META.json`). Never edit unrelated topics or overwrite learner edits.
4. Validate, sync Angular & React route registries, regenerate root `README.md` + GitHub Pages `index.html`, commit, and push:
   ```bash
   node scripts/publish-topic.mjs topics/<NN-slug>
   ```
5. Report scope changed, live GitHub Pages Explainer URL, GitHub README URL, Angular vs React failure reproduced, checks actually run, remaining local Mac verification commands (`npm run dev:all`, `npm run test:angular`, `npm run test:react`, `npm run e2e:both`), and any gaps. Never publish to `openbot.site` unless explicitly requested.
