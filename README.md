# Senior Frontend Engineering Studio (`Angular + React`)

> **Goal:** Deepen production judgment in **both Angular and React** for Senior Full-Stack & Frontend Software Engineer interviews — not repeat beginner tutorials. Both frontends talk to the **same NestJS Chaos API**, share **one TypeScript + Zod contract**, mount **every topic side-by-side under `topics/<NN-topicname>/`**, and pass **one shared Playwright E2E suite**.

> [!IMPORTANT]
> **Definition of Done (Every Topic `01` – `16`):** Mark a topic complete **only** when you can:
> 1. **Reproduce a real failure** against the shared NestJS API (out-of-order race, stale UI, `422` lost draft, `401` refresh stampede, layout thrash, or `409` conflict)
> 2. **Explain the mechanism** in both Angular and React
> 3. **Verify the fix with automated tests** (Angular unit + React Testing Library + shared Playwright E2E)
> 4. **Defend an alternative trade-off** in `DECISION_LOG.md` without notes

---

## Live Studio Progress

<!-- FE_STATS_START -->
**Published Topics:** 1 / 16 · **P0 Core:** 1 / 10 · **P1 Production & AI:** 0 / 5 · **P2 Capstone:** 0 / 1 · **Last Updated:** 2026-12-18
<!-- FE_STATS_END -->

<!-- FE_INDEX_START -->
| # | Priority | Topic | Live Explainer | Studio Links |
| :---: | :---: | :--- | :---: | :--- |
| **FE-01** | `P0` | JS/TS Runtime, Event Loop & Type Safety | [▶ Play Visualizer](https://vignesh-thangaraj.github.io/senior-fe-studio/topics/01-js-ts-runtime-event-loop/explainer/) | [Guide](topics/01-js-ts-runtime-event-loop/README.md) · [Angular](topics/01-js-ts-runtime-event-loop/angular/) · [React](topics/01-js-ts-runtime-event-loop/react/) · [E2E](topics/01-js-ts-runtime-event-loop/e2e/contract.spec.ts) · [Decisions](topics/01-js-ts-runtime-event-loop/DECISION_LOG.md) |
<!-- FE_INDEX_END -->

---

## Code & Architecture Design (Living Workbench + Uniform Per-Topic Folders)

One `npm install` at the repo root powers **NestJS**, **Angular (v19+)**, **React (Vite)**, and **Playwright**. Every topic (`01-topicname` .. `16-topicname`) keeps **all** of its docs, interactive visual explainer, Angular lab, React lab, shared Playwright contract test, and reference solutions together in **one folder** — zero scattering and zero duplicate `node_modules`.

```text
senior-fe-studio/
├── packages/
│   └── contracts/                      # 1 shared TS + Zod API contract (GridQuery, GridRow, 422 ApiError, Auth, SSE, HITL)
├── apps/
│   ├── api/                            # 1 shared NestJS Chaos API (:3000) — ?delayMs, ?failStatus, 422, 401 refresh, 409, SSE
│   ├── angular-app/                    # 1 modern Angular v19+ shell (:4200) — auto-mounts topics/<NN-slug>/angular/
│   └── react-app/                      # 1 modern React + Vite shell (:5173) — auto-mounts topics/<NN-slug>/react/
├── e2e/                                # Shared Playwright config (`APP_TARGET=angular|react`) discovering topics/*/e2e/*.spec.ts
├── docs/
│   ├── curriculum.fe.v1.json           # Frozen 16-topic Senior FE curriculum (P0/P1/P2)
│   └── learning-quality/README.md      # Predict-Run-Explain teaching & verification standard
├── skills/                             # Isolated fe-* OpenBot skills (zero touch to daily-coding-challenges or /data/.codex/skills)
├── scripts/                            # Scaffolder, route auto-registry, validator, portal generator & publisher
└── topics/                             # ONE uniform folder per topic (01-topicname .. 16-topicname)
    └── 06-http-server-state-cancellation/
        ├── README.md                   # Single Notion-style dual-framework guide (failure -> Angular vs React -> Predict-First -> defense)
        ├── assets/explainer.svg        # Zero-JS CSS @keyframes animated concept diagram (plays inline on GitHub)
        ├── explainer/index.html        # Zero-CDN interactive Canvas mechanism visualizer (GitHub Pages)
        ├── angular/                    # Angular side (hot-reloads at http://localhost:4200/topics/06-http-server-state-cancellation)
        │   ├── lab.component.ts        #   Active starter you edit (reproduces failure -> implement fix!)
        │   ├── lab.spec.ts             #   Focused Angular regression test (Vitest / TestBed)
        │   └── reference/              #   Verified Angular reference solution (don't peek until green!)
        ├── react/                      # React side (hot-reloads at http://localhost:5173/topics/06-http-server-state-cancellation)
        │   ├── LabPage.tsx             #   Active starter you edit (mirrored contract!)
        │   ├── LabPage.test.tsx        #   Focused React Testing Library regression test
        │   └── reference/              #   Verified React reference solution (don't peek until green!)
        ├── e2e/
        │   └── contract.spec.ts        # ONE shared Playwright E2E test proving identical behavior in BOTH apps!
        ├── DECISION_LOG.md             # Compare Angular vs React engineering decisions & trade-offs
        └── TOPIC_META.json             # Machine-readable metadata for auto-routes, portal & validation
```

```mermaid
flowchart LR
    C["packages/contracts<br/>(Shared TS + Zod)"]
    API["apps/api · NestJS :3000<br/>(?delayMs, 422, 500, 401, 409, SSE)"]
    NG["apps/angular-app :4200<br/>(mounts topics/NN-*/angular/)"]
    RC["apps/react-app :5173<br/>(mounts topics/NN-*/react/)"]
    PW["Shared Playwright E2E<br/>(topics/NN-*/e2e/contract.spec.ts)"]
    C --> API
    C --> NG
    C --> RC
    API <--> NG
    API <--> RC
    NG --> PW
    RC --> PW
```

---

## Expert Frontend Master Curriculum (`01` – `16`)

### `P0` — Core Senior Interview Depth (10 Topics)

| # | Priority | Topic Folder | Shared JS / Browser Foundation | Angular Depth | React Depth | Proof of Depth (Failure → Fix → Defense) |
| :---: | :---: | :--- | :--- | :--- | :--- | :--- |
| **01** | `P0` | `01-js-ts-runtime-event-loop` | Call stack, microtasks vs macrotasks vs `rAF`; closures; `Promise` combinators; `AbortController`; strict TS generics, discriminated unions, `never` & `Zod` | RxJS scheduler timing vs microtasks; strict template/TS config; typed API contracts | Closure snapshots per render; async cancellation w/ `AbortController`; strict prop/event unions | Trace mixed `Promise`/`setTimeout`/`rAF` execution; build `promiseAllSettled` + abortable retry helper in strict TS. |
| **02** | `P0` | `02-rendering-update-scheduling` | What triggers re-evaluation vs DOM mutation; state batching vs synchronous layout reads | Change detection; Default vs `OnPush`; `Zone.js` vs zoneless; signals, events & `AsyncPipe`; lifecycle & render callbacks; `markForCheck` vs `detectChanges` | Render vs commit; state snapshots & batching; reconciliation, `key` & state identity (index-key bug); Strict Mode double-invoke; render vs DOM update | Diagnose a stale UI and an index-key state-corruption bug; explain what actually scheduled (or failed to schedule) the update. |
| **03** | `P0` | `03-reactivity-effects-lifetimes` | Push vs pull reactivity; avoiding effect cascades; subscription/timer teardown & races | `signal`, `computed`, `effect`, `linkedSignal`; RxJS interop (`toSignal`/`toObservable`); `takeUntilDestroyed`; `switchMap`/`mergeMap`/`concatMap`/`exhaustMap`; `catchError` placement; `shareReplay` | Derived vs stored state; event handlers vs `useEffect`; dependency arrays, cleanup, stale closures, `useRef` & custom hooks | Reproduce an out-of-order async result AND a stale closure or leaked subscription; add a regression test for both. |
| **04** | `P0` | `04-components-templates-typed-apis` | Controlled vs uncontrolled ownership; composition over prop explosion; reusable contracts | Standalone vs `NgModule` interop; signal & decorator `input()`/`output()`/`model()`; content projection; queries; directives & pure pipes; `@for` stable `track` | Function components & JSX; typed props/events; composition via `children`; controlled APIs; lifting state; Portals | Design the same reusable **server-side grid + filter bar** API in both frameworks; defend what the grid controls vs the caller. |
| **05** | `P0` | `05-state-ownership-di-architecture` | State placement matrix: **URL state** vs **Server cache** vs **Local component** vs **Shared client state** | Hierarchical DI, injection context, `InjectionToken`, factory/multi-providers, root/route/component scopes; signals, service state & NgRx when justified | `useState`, `useReducer`, Context re-render traps, Zustand or Redux Toolkit; granular selectors & subscriptions | Explain who owns every state value in the grid; diagnose a duplicate Angular service instance and excessive React Context updates. |
| **06** | `P0` | `06-http-server-state-cancellation` | In-flight race conditions, read vs write idempotency, caching/invalidation & stale-while-revalidate | `HttpClient`, functional interceptors (`HttpInterceptorFn`), RxJS `switchMap` cancellation, `resource`/`httpResource` where supported; caching, invalidation & retries | TanStack Query: `queryKey`, `AbortSignal` cancellation, `staleTime` vs `gcTime`, pagination, mutations, invalidation, optimistic updates & rollback | **Lab 1 (*Latest Filter Wins*):** Delay request #1 so #2 returns first; prove #2 wins, explain what happens if the server ignores abort, and why retrying a mutation differs from retrying a read. |
| **07** | `P0` | `07-routing-deeplinks-auth-boundaries` | URL as source of truth; browser history (`Back`/`Forward`); UI guards are UX, **NestJS enforces auth** | Lazy & nested routes, preloading, query params, functional guards, resolvers, route-level providers & navigation errors | React Router modes; nested routes, `searchParams`, lazy routes, loaders/actions, pending & error UI | Verify browser **Back** restores grid filters, deep links hydrate cleanly, and **NestJS rejects a forbidden request independently of the UI**. |
| **08** | `P0` | `08-forms-validation-write-safety` | Dirty/touched state, cross-field & async validation, server error mapping, preventing double-submit | Typed reactive forms, `FormArray`/`FormRecord`, async & cross-field validators, dynamic forms, `ControlValueAccessor`, server errors; Signal Forms where supported | Controlled vs uncontrolled inputs, React Hook Form + `Zod`, field arrays, async validation & server error binding | Build the same **editable grid row** in both apps; preserve the draft on `422` server validation failure and prevent duplicate writes on double-click. |
| **09** | `P0` | `09-browser-perf-virtualization-profiling` | Critical Rendering Path; layout thrashing vs GPU `transform`/`opacity`; Event Delegation; Core Web Vitals (**LCP, CLS, INP**); **100K-row virtualization & `rAF` batching** | Angular DevTools, Chrome traces, stable `@for track`, pure pipes, expensive template calls, **AG Grid cell-renderer cost**, CDK virtualization, lazy routes & `@defer` | React DevTools Profiler, state colocation, `memo`/`useMemo`/`useCallback` trade-offs, React Compiler awareness, `useTransition`/`useDeferredValue`, lazy loading & virtualization | Measure a slow interaction first in Chrome DevTools; separate network, JS, rendering, and layout cost; compare before and after traces. |
| **10** | `P0` | `10-testing-regression-playwright-e2e` | Test pyramid: focused unit/component regressions + framework-agnostic E2E contract tests | `TestBed`, component behavior tests, `HttpTestingController`, `RouterTestingHarness`, virtual time & RxJS marbles; Vitest vs Karma/Jasmine in legacy repos | React Testing Library, async `userEvent`, MSW/network mocking, error boundary tests, profiler checks | Run **one shared Playwright E2E suite** passing identically against both Angular and React apps, plus focused framework regression tests. |

### `P1` — Senior Production Breadth, Security & AI-Native FE (5 Topics)

| # | Priority | Topic Folder | Shared JS / Browser Foundation | Angular Depth | React Depth | Proof of Depth (Failure → Fix → Defense) |
| :---: | :---: | :--- | :--- | :--- | :--- | :--- |
| **11** | `P1` | `11-error-recovery-ui-resilience` | Render crashes vs expected `4xx`/`5xx`/timeout failures; non-destructive retry & rollback | Local error handling vs global `ErrorHandler`, HTTP retry boundaries, loading/empty/error state & rollback | Render errors vs request errors, Error Boundaries, Suspense with supported data sources, query retry/reset & rollback | Inject slow responses and `500`/`422` errors; prove the user can retry without losing work or duplicating writes. |
| **12** | `P1` | `12-rendering-delivery-strategies` | TTFB vs FCP vs TTI/INP; hydration cost & mismatches; zero-downtime lazy-chunk deploy safety | CSR, SSR, prerendering, hydration, **incremental hydration**, event replay & mismatch debugging | CSR, SSR, Streaming SSR (`Suspense`), hydration mismatches; distinguish **React** vs **Next.js App Router / RSC** | Defend whether an authenticated enterprise dashboard actually needs SSR; explain caching, auth-cookie, and debugging costs. |
| **13** | `P1` | `13-ui-systems-a11y-focus` | Semantic HTML, ARIA (`combobox`/`dialog`/`grid`), keyboard navigation, focus trap & restoration | Angular Material / CDK overlays, focus trap, theming, View Encapsulation & responsive layouts | Headless primitives, Portals, focus management, CSS Modules / design tokens | Make the grid, filter bar, and edit modal **100% keyboard operable**; verify focus traps inside the dialog and returns on close. |
| **14** | `P1` | `14-security-browser-auth-tooling` | SOP & **CORS Preflight**; XSS vs CSRF + `SameSite`; **`HttpOnly` BFF vs `localStorage` JWT**; **OAuth2 PKCE**; **single-flight `401` token-refresh queue** | Built-in sanitization & escape hatches, CSP/Trusted Types, strict templates, AOT, bundle budgets, functional `401` refresh interceptor & incremental upgrades | Escaping & unsafe HTML, CSP, session/BFF boundaries, single-flight `401` `authFetch` interceptor, Vite/ESLint/upgrade discipline | Explain XSS vs CSRF and what NestJS enforces; prove N concurrent `401` calls trigger only 1 refresh; outline a small reversible upgrade plan. |
| **15** | `P1` | `15-realtime-ai-native-frontend` | Polling vs **SSE (`fetch` `ReadableStream`)** vs WebSockets; 60 tok/s buffering; `AbortController`; **inline citations `[1]` + abstention UX**; **HITL Dry-Run Approval Inbox** + conflict guard | RxJS/Signal streaming accumulator from `ReadableStream`/WS, `OnPush`/zoneless token batching, dry-run diff modal & optimistic `ETag`/version guard | Buffered SSE hook w/ `AbortController`, live tool-call cards, clickable citation previews, concurrent-approver `409 Conflict` dialog | Parse split/chunked SSE frames cleanly with live cancel; handle two operators approving the same HITL action concurrently (`409`). |

### `P2` — Senior Capstone & Role-Specific Depth (1 Topic)

| # | Priority | Topic Folder | Shared JS / Browser Foundation | Angular Depth | React Depth | Proof of Depth (Failure → Fix → Defense) |
| :---: | :---: | :--- | :--- | :--- | :--- | :--- |
| **16** | `P2` | `16-fe-system-design-machine-coding` | Timed 45m Machine Coding (Race-Safe Combobox, Virtualized Editable Grid, Optimistic Kanban) + **FE System Design** *(Live Order Book / AI Copilot Workspace)* | Micro-frontends, i18n, realtime, PWA/offline, shared libraries & legacy `NgModule` → Standalone migrations | Next.js App Router caching & RSC boundaries, micro-frontends, i18n, realtime & PWA/offline | Complete 1 timed 45-min Machine Coding round + 1 FE System Design defense; pick P2 sub-topics **only** when matching a JD. |

---

## 4-Week Paired Execution Plan (Shared NestJS API + Shared Grid)

Use a focused **3-hour FE block on 3 days/week** (**75 min Angular + 75 min React + 30 min comparing decisions & running shared Playwright tests**). Keep your other 3 full-stack blocks for NestJS (`BE Bot`), with `DSA`, `AI`, and `System Design` in their own specialist bots.

| Week | Paired Exercise (Same NestJS API & Grid) | Topics | Concrete Deliverable |
| :---: | :--- | :--- | :--- |
| **Week 1** | **URL-driven filtering, state ownership & request cancellation** | `01` – `06` | Identical grid filtering in both apps; delayed-request race test proving latest filter wins; state-ownership log |
| **Week 2** | **Editable rows, validation, optimistic updates & resilience** | `08`, `10`, `11` | Editable grid row passing `422` draft preservation, optimistic rollback, double-submit guard & shared Playwright E2E |
| **Week 3** | **Routing, permissions, `401` refresh, A11y & profiling** | `07`, `09`, `12` – `14` | Deep link + Back restore + independent NestJS RBAC denial + single-flight `401` refresh + keyboard dialog + before/after trace |
| **Week 4** | **AI/Real-Time streaming drawer + timed debugging & defense** | `15`, `16` | Live SSE/HITL drawer on the grid + 1 timed 45-min blind bug-fix/machine-coding drill + oral trade-off defense without notes |

---

## Developer Workflow & Commands (Node 22+ Recommended)

```bash
# 1. Install once at workspace root (Node 22+ recommended for Angular v19 + Vite + native TS scripts)
npm install

# 2. Launch the full dual-framework workbench (NestJS :3000 + Angular :4200 + React :5173)
npm run dev:all

# 3. Run framework unit tests & shared Playwright E2E against BOTH apps
npm run test:api
npm run test:angular
npm run test:react
npm run e2e:angular
npm run e2e:react
npm run e2e:both

# 4. Validate repo, curriculum, explainers, auto-routes & portal (fast zero-install check on coding-pi!)
npm run validate
```

---

## Official & Optional References (`\$0 / ₹0` Baseline)

- **Angular Official:** [Signals](https://angular.dev/guide/signals) · [Zoneless](https://angular.dev/guide/zoneless) · [Hydration](https://angular.dev/guide/hydration) · [Testing](https://angular.dev/guide/testing) · [Migrations](https://angular.dev/reference/migrations) · [Releases](https://angular.dev/reference/releases)
- **React & Ecosystem Official:** [Render & Commit](https://react.dev/learn/render-and-commit) · [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect) · [Managing State](https://react.dev/learn/managing-state) · [Profiler](https://react.dev/reference/react/Profiler) · [TanStack Query Cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation) · [React Router Modes](https://reactrouter.com/start/modes) · [Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- *Optional Video Cherry-Picks (Only for Targeted Weak Spots):* Max Schwarzmüller ([Angular](https://www.udemy.com/course/the-complete-guide-to-angular-2/) / [React](https://www.udemy.com/course/react-the-complete-guide-incl-redux/)) · Angular University ([Definitive Angular](https://www.udemy.com/course/angular-course/) · [RxJS in Practice](https://cvn.udemy.com/course/rxjs-course/)) · Jonas Schmedtmann ([Ultimate React](https://www.udemy.com/course/the-ultimate-react-course/)) · Mosh ([Angular 4](https://codewithmosh.com/p/angular-master-class) / [React Part 1](https://codewithmosh.com/p/ultimate-react-part1) & [Part 2](https://codewithmosh.com/p/ultimate-react-part2))

## Bot Isolation

- **Dedicated OpenBot Agent:** **`Senior FE Studio`** (`Reasoning Effort = high`) operating strictly inside `/data/OpenBot/Shared/senior-fe-studio` with its own scoped GitHub deploy key.
- **Zero Cross-Bot Touch:** Never modifies `Daily Coding Challenges`, `first-principles-learning-lab`, or `/data/.codex/skills`.
