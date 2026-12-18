# {{ID}} · {{TITLE}}

> **Priority:** `{{PRIORITY}}` · **Week:** {{WEEK}} · **Angular Route:** `/topics/{{SLUG}}` (`:4200`) · **React Route:** `/topics/{{SLUG}}` (`:5173`)

[![Open Interactive Visualizer](https://img.shields.io/badge/▶_Open_Interactive_Visualizer-GitHub_Pages-2563eb?style=for-the-badge)](https://vignesh-thangaraj.github.io/senior-fe-studio/topics/{{SLUG}}/explainer/)

![Animated Concept Explainer](assets/explainer.svg)

---

## 1. Production Failure & Core Question

> **Core Question (Predict First, Revisit After Fixing Both Apps):** *{{QUESTION}}*

- **Proof of Depth Target:** {{PROOF_OF_DEPTH}}
- **Concrete Production Failure:** TODO: Replace with a realistic enterprise failure scenario reproducing this exact bug against our shared NestJS API.

---

## 2. Shared JS & Browser Mechanism

- **Foundation Covered:** {{SHARED_FOUNDATION}}
- **Why Both Frameworks Hit This:** TODO: Replace with the underlying JS/DOM/HTTP constraint that governs both Angular and React before framework abstractions enter the picture.

---

## 3. Angular vs React Decision Matrix

| Engineering Dimension | Angular (`angular/lab.component.ts`) | React (`react/LabPage.tsx`) | Trade-Off & When Alternative Wins |
|---|---|---|---|
| **Mechanism** | {{ANGULAR_DEPTH}} | {{REACT_DEPTH}} | TODO: Replace with crisp trade-off comparison |

```mermaid
flowchart LR
  API["Shared NestJS Chaos API :3000"]
  NG["Angular :4200\n/topics/{{SLUG}}"]
  RC["React :5173\n/topics/{{SLUG}}"]
  PW["Shared Playwright E2E\ne2e/contract.spec.ts"]
  API <--> NG
  API <--> RC
  NG --> PW
  RC --> PW
```

---

## 4. Predict-First Experiments

> **Visualizer Spec:** {{SIMULATION_SPEC}}

Open the **[Interactive Visualizer](https://vignesh-thangaraj.github.io/senior-fe-studio/topics/{{SLUG}}/explainer/)** and run these 3 scenarios:

### Experiment 1 — Typical Baseline
- **Change / Hold Constant:** Baseline configuration.
- **Predict first:** What happens next, and which state transition proves why?
<details>
<summary>Reveal expected observation &amp; reasoning</summary>

TODO: Replace with reproducible observation and Angular vs React explanation.

</details>

### Experiment 2 — Worst Case (Stressed Condition)
- **Change / Hold Constant:** Name the single condition stressed and what stays constant.
- **Predict first:** Where does the naive implementation fail first?
<details>
<summary>Reveal expected observation &amp; reasoning</summary>

TODO: Replace with reproducible failure trace and fix mechanism.

</details>

### Experiment 3 — Edge Case / Boundary Trap
- **Change / Hold Constant:** Name the boundary crossed.
- **Predict first:** What breaks just across this boundary?
<details>
<summary>Reveal expected observation &amp; reasoning</summary>

TODO: Replace with reproducible boundary trace.

</details>

---

## 5. Paired Code Lab Walkthrough (`angular/`, `react/`, `e2e/`)

> **Lab Spec:** {{LAB_SPEC}}

1. Start the workbench from repo root: `npm run dev:all` (NestJS `:3000` + Angular `:4200` + React `:5173`).
2. Reproduce the failure on **both** `http://localhost:4200/topics/{{SLUG}}` and `http://localhost:5173/topics/{{SLUG}}`.
3. Fix **[`angular/lab.component.ts`](angular/lab.component.ts)** and verify with [`angular/lab.spec.ts`](angular/lab.spec.ts) (`npm run test:angular`).
4. Fix **[`react/LabPage.tsx`](react/LabPage.tsx)** and verify with [`react/LabPage.test.tsx`](react/LabPage.test.tsx) (`npm run test:react`).
5. Prove identical user behavior with **[`e2e/contract.spec.ts`](e2e/contract.spec.ts)** (`npm run e2e:both`).
6. Record your engineering trade-offs in **[`DECISION_LOG.md`](DECISION_LOG.md)** before comparing against [`angular/reference/lab.component.ts`](angular/reference/lab.component.ts) and [`react/reference/LabPage.tsx`](react/reference/LabPage.tsx).

---

## 6. Misconceptions, Transfer Challenge & Official References

- **Common Senior Interview Misconceptions (Predict → Counterexample):**
  1. **Misconception 1:** TODO: Replace with plausible misconception → counterexample → corrected mental model.
  2. **Misconception 2:** TODO: Replace with plausible misconception → counterexample → corrected mental model.
  3. **Misconception 3:** TODO: Replace with plausible misconception → counterexample → corrected mental model.
- **Unfamiliar Transfer Prompt:** TODO: Replace with a changed constraint asking how your Angular and React designs would adapt.
- **Official References:**
  - [Angular Documentation](https://angular.dev)
  - [React Documentation](https://react.dev)
