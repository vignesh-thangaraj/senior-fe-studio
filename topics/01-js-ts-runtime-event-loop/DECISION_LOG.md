# FE-01 · Which operation owns the screen?

## Coverage map

| Skill | Build or inspect | Evidence |
| --- | --- | --- |
| Stack, tasks, microtasks, frame timing | Edit the simulator, then run the browser probe in each lab | Compare the two possible frame orders. The shared browser test checks only guaranteed ordering. |
| Closures and retry lifetime | Start the blocked filter, switch to active during backoff | Check the final label, number of attempts and pending count after both settle. |
| Promise combinators and generics | Choose a batch policy in the guide, implement promiseAllSettled in TypeScript | Run the helper tests with mixed outcomes, reverse completion and empty input. |
| Angular strict templates, RxJS scheduling and HttpClient | Compare queue, asap and async schedulers. Inspect the typed signal and request teardown. | Angular tests check a cancelled subscription, backoff and malformed JSON data. |
| React render snapshots, typed props and events | Trace the callback that captured the old filter and its controller. | React tests check abort on replacement and unmount, plus contract failure. |
| Discriminated unions, never and Zod | Add a new state variant and compile. Try an invalid grid response. | The exhaustive switch must reject an unhandled state. Bad data must stop without retry. |

## Defend a design from a blank sheet

| Decision | Angular | React |
| --- | --- | --- |
| Which object outlives one callback? | Component instance with a signal for visible state | A ref survives renders while state drives the view |
| Where does a request stop? | Tie the subscription to a signal or let switchMap own the entire retry chain | Pass the signal to fetch and clear the wait on abort |
| What is the cost of the alternative? | An inner retry that escapes switchMap survives unsubscription | Ignoring late writes alone still spends bandwidth and retry capacity |

Explain why a single retry is reasonable for this GET. Which failures deserve a retry budget? How would you detect wasted requests even if the last label looks right? Sketch an alternative using an RxJS stream or a query cache. State who owns its timer and when a shared request can safely stop.

<details><summary>Level 1 · Conceptual question</summary>

At the instant B starts, is A waiting on a network response, a timer, or a queued continuation? Can the answer change before the next click?

</details>
<details><summary>Level 2 · Invariant</summary>

Only the current operation may commit data or an error. Invalidating it must also prevent a future attempt. Reading a value prepared by a timer requires a causal link to that timer.

</details>
<details><summary>Level 3 · Partial walkthrough</summary>

Give each start a fresh controller. Thread its signal through both the wait and request. Check ownership again after awaiting, including in the failure path. Let the timer resolve a promise and sample readiness in its continuation. Track outstanding operations separately so a cancelled operation can still decrement its count.

</details>

**Transfer.** A trade submission times out after the server may have accepted it. Defend a recovery policy that avoids duplicate execution. Specify what the client must learn from the server before enabling another submission.
