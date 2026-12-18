# FE-01 · JS/TS Runtime, Event Loop & Type Safety

[Open the queue lab](https://vignesh-thangaraj.github.io/senior-fe-studio/topics/01-js-ts-runtime-event-loop/explainer/) · [Offline HTML](explainer/index.html) · [Workbench setup](../../README.md) · [Decision log](DECISION_LOG.md)

## 1. Production Failure & Core Question

You switch an orders dashboard from **Blocked** to **Active**. Active orders appear. A second later the screen switches back. The server returned exactly what each request asked for. How could a test that waits for “active” pass while this defect ships?

**Predict before running.** Why does a resolved Promise execute before setTimeout(0), and how does AbortController stop stale async work? Be precise about what actually executes. What can you still cancel after the server has already returned a 503?

![An older blocked filter retries after active loads. Cancelling the wait preserves the active result.](assets/explainer.svg)

## 2. Shared JS & Browser Mechanism

### Trace the dependency

```ts
let ready = false;
setTimeout(() => { ready = true; console.log("timer"); }, 0);
Promise.resolve().then(() => console.log("read", ready));
requestAnimationFrame(() => console.log("frame"));
console.log("stack");
```

1. The current stack registers three callbacks and logs `stack`. The promise is fulfilled immediately. Its reaction waits in the microtask queue.
2. When the stack unwinds, the browser reaches a microtask checkpoint. The reaction logs `read false`. Work added by a microtask joins the end of the queue and runs before that checkpoint finishes.
3. A timer becomes eligible for a later task. The browser may have a rendering opportunity before that task. The frame callback can therefore appear on either side of `timer`. A background tab may defer it much longer.

The browser has multiple task sources. The simulator's macrotask lane represents timers alone. A frame callback runs during a rendering update, before a possible paint. To require a successful read, express the dependency on the producer finishing. A fixed delay merely guesses at that moment.

### Trace the lifetime

A closure retains access to bindings. The probe sees a shared mutable `ready`. Each invocation of the filter handler instead has its own `filter` binding. B starting cannot rewrite the A captured by the old retry. Both handlers can still write to the same view.

Draw the operation as **attempt → waiting timer → next attempt → parse → commit**. A signal can notify cooperating stages. A settled promise cannot be undone. Clear the pending timer and settle its promise on cancellation, stop the active transport, and check ownership before either a success or an error reaches the screen. This does not roll back server-side work.

### Choose the batch policy

Suppose a slow orders request succeeds, a fast permissions request rejects and a medium-latency cache read succeeds. All three are already running.

| Policy | What the caller observes | Where it fits |
| --- | --- | --- |
| `Promise.all` | The permissions rejection arrives first | All inputs are required |
| `Promise.allSettled` | Three tagged outcomes in input order after the last settles | Independent dashboard tiles |
| `Promise.race` | The first settlement, here a rejection | A deadline, with explicit cleanup of the losing work |
| `Promise.any` | The cache result, or an AggregateError if every input rejects | Equivalent replicas of the same data |

The cache is a usable winner only if it satisfies the same contract. None of these policies cancels siblings. With empty input, `all` and `allSettled` fulfill with empty arrays, `any` rejects and `race` stays pending.

**Type boundary.** Start at [the shared grid schema](../../packages/contracts/src/index.ts). A response typed as `GridResponse` can still contain `{ total: "0" }`. Accept external data as `unknown`, parse it with `GridResponseSchema`, and expose the resulting type only on success. A parse error is terminal here. In [scenario.ts](scenario.ts), add a new `kind` to `View` without updating `describe`. Explain why the assignment to `never` now fails. Restore the exhaustive switch before continuing.

## 3. Angular vs React Decision Matrix

| Decision | Angular | React |
| --- | --- | --- |
| Who owns the operation? | A component field spans events. A signal exposes the view to the OnPush template. | A ref spans renders. Each event handler captures its render's values. Functional updates keep concurrent counters accurate. |
| What actually stops I/O? | With the configured fetch backend, unsubscribing tears down the request. Bridge abort to the subscription before converting it to a promise. | Pass the operation signal to fetch. Route changes also require unmount cleanup. |
| Where are invalid states rejected? | Strict TypeScript and strictTemplates check expressions. HttpClient's generic cannot inspect a payload. | A typed button callback accepts choose or reset. Only choose carries a filter. Props cannot validate network data. |
| When would you change design? | A continuous search stream favors switchMap when it owns the retry and wait together. | Multiple consumers may justify a query cache with shared request ownership. A single component should not cancel another consumer's data. |

**Angular timing experiment.** Import the three schedulers from `rxjs` and try these statements in one synchronous handler with no other scheduled work.

```ts
queueScheduler.schedule(() => console.log("Q"));
Promise.resolve().then(() => console.log("P"));
asapScheduler.schedule(() => console.log("S"));
asyncScheduler.schedule(() => console.log("T"));
console.log("end");
```

With the default RxJS 7 browser implementations and zero delay, expect **Q, end, P, S, T**. Queue runs synchronously when idle, asap schedules a promise-backed flush, and async uses timer scheduling. Move the promise registration below asap to reverse P and S. An already queued asap flush can batch multiple actions. Do not extrapolate a universal priority from this isolated run.

```mermaid
flowchart LR
  A[Angular HttpClient] --> N["NestJS GET /api/grid"]
  R[React fetch] --> N
  N -->|503 on A| W[Wait once]
  W -->|still current| N
  B[Choose B] -->|invalidate A| W
  N -->|200| Z[Validate grid]
  Z --> C{Still current?}
  C -->|yes| V[Commit result]
  C -->|no| D[Discard]
```

## 4. Predict-First Experiments

Use the [simulator](explainer/index.html) locally or on Pages. Each line schedules one action. A `>` schedules the next action from inside the preceding callback. Type your log before pressing **Check prediction**.

**Typical.** Keep all four lines. Change only the timer versus frame policy. Which two labels can trade places?

<details><summary>Reveal the invariant</summary>

Timer first gives **A C B D**. Frame first gives **A C D B**. The promise C precedes both. Compare this with the live queue probe. Its extra reader runs early in the starter, even though the timer was registered first.

</details>

**Worst case.** Keep frame priority. Shorten the long promise chain by one link. How many microtasks must the first frame wait for?

<details><summary>Reveal the delayed frame</summary>

The full log is **A B I C D E G H F T**. Seven microtasks run before F. I was already queued when B appended C. Remove the final promise H and six remain. The player counts callbacks, not milliseconds. An endlessly replenished queue could prevent the frame altogether.

</details>

**Edge case.** Keep the two initial frame registrations. Compare A scheduling C via a microtask with A scheduling C directly. Can C join D in the first frame?

<details><summary>Reveal the frame boundary</summary>

The preset yields **A B D C E F**. B runs after A returns and before D. The first frame's callback batch has already been selected. C waits for frame two. Removing B leaves **A D C E F** under this policy. In the live probe, assert only that the promise precedes the frame and timer.

</details>

## 5. Paired Code Lab Walkthrough

1. From the repository root on your development machine, install workspace dependencies once with `npm install` and the browser with `npx playwright install chromium`. Start all three apps with `npm run dev:all`. Keep this terminal open.
2. Open the [Angular starter](http://localhost:4200/topics/01-js-ts-runtime-event-loop) and [React starter](http://localhost:5173/topics/01-js-ts-runtime-event-loop). In each, click **Run queue probe**. Explain the early read. Then start **A** and click **B** as soon as “Retry scheduled” appears. Wait until pending is zero. With the seed data, active shows five orders before blocked returns with four.
3. Check the network panel against these GET requests at `http://localhost:3000/api/grid`. Delay values are injected server waits.

| Operation | Query | Expected behavior |
| --- | --- | --- |
| A, first attempt | `?status=blocked&delayMs=40&failStatus=503` | Start the 1,500 ms retry wait |
| B | `?status=active&delayMs=40` | Display active orders |
| A, second attempt | `?status=blocked&delayMs=450` | Only a still-current A should send it |

4. Read [the shared probe](probe.ts) and [the shared test](e2e/contract.spec.ts), then edit [Angular](angular/lab.component.ts) and [React](react/LabPage.tsx). Keep the test IDs. Make the sample wait on its producer. Build a generic retry helper that handles one 503, replacement, Clear, teardown, and malformed responses. Check both cancellation windows by switching during the wait and during the retry itself. Switching after dispatch can still cost three attempts.
5. In a scratch TypeScript module, build `promiseAllSettled<T>` without using the native method. Accept values and promise-like inputs, retain input order, and use `PromiseSettledResult<Awaited<T>>`. Make a rejected item a tagged outcome. Test a slow first item, a rejection and an empty input. Compare with the [helper tests](reference/async.test.mjs) and [trace tests](reference/trace.test.mjs) and then the [implementation](reference/async.ts).
6. Run the checks below in a second terminal. The focused [Angular tests](angular/lab.spec.ts) and [React tests](react/LabPage.test.tsx) target the reference components. The default browser contract characterizes both the original failure and the fixed reference. Use the last command **after editing** to apply the fixed expectations to your own starters.

```bash
# Node 22.13+ for the standalone helper tests
node --experimental-strip-types --test topics/01-js-ts-runtime-event-loop/reference/*.test.mjs
npm run test:api
npm run test:angular
npm run test:react
npm run e2e:both
FE01_CHECK_WORK=1 npm run e2e:both
```

7. Load the [Angular reference](http://localhost:4200/topics/01-js-ts-runtime-event-loop?reference) and [React reference](http://localhost:5173/topics/01-js-ts-runtime-event-loop?reference) in fresh tabs. During backoff, A then B must end on active with **two attempts**. Leave A alone and it should succeed on its second attempt. Compare the [Angular teardown](angular/reference/lab.component.ts) with [React cleanup](react/reference/LabPage.tsx). Close the code and answer the [defense prompts](DECISION_LOG.md).

## 6. Misconceptions, Transfer Challenge & Official References

- **“First registration wins.”** Register a timer before a fulfilled promise reaction. The reaction still sees the old flag.
- **“A frame always beats a timer.”** Run both policies. A frame needs a rendering opportunity.
- **“Aborting fetch handles the whole retry.”** Abort during backoff. There may be no active fetch to cancel.
- **“A typed response is safe.”** Try a 200 with a string total. A type assertion alone lets it through.
- **“Seeing active proves the fix.”** The broken starter also displays active. Wait for zero pending and verify both the final label and attempt count.

**Transfer challenge.** An analytics view starts three independent reports, two of which share a cached request with another tab in the same app. One report fails and the user switches accounts. Sketch the ownership boundary, partial results policy, and a test proving that the previous account's data can never appear.

**Further reading**

- [HTML event loop and rendering](https://html.spec.whatwg.org/multipage/webappapis.html#event-loop-processing-model) · [Promise combinators](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) · [AbortSignal](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal)
- [Angular HTTP requests](https://angular.dev/guide/http/making-requests) · [Strict templates](https://angular.dev/tools/cli/template-typecheck) · [RxJS schedulers](https://rxjs.dev/guide/scheduler)
- [React state snapshots](https://react.dev/learn/state-as-a-snapshot) · [Testing Library async assertions](https://testing-library.com/docs/dom-testing-library/api-async/)
- [TypeScript narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Zod 3 parsing](https://v3.zod.dev/)
- For alternative ownership models, compare [TanStack Query cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation) and [React Router race conditions](https://reactrouter.com/explanation/race-conditions).
