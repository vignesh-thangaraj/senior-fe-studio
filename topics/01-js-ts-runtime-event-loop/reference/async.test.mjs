// node --experimental-strip-types --test topics/01-js-ts-runtime-event-loop/reference/async.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { promiseAllSettled, retry } from "./async.ts";

test("mixed batch keeps input positions and accepts an empty iterable", async () => {
  const slow = Promise.withResolvers();
  const result = promiseAllSettled([slow.promise, Promise.reject("bad"), 42]);
  slow.resolve("last");
  assert.deepEqual(await result, [
    {status:"fulfilled", value:"last"}, {status:"rejected", reason:"bad"}, {status:"fulfilled", value:42},
  ]);
  assert.deepEqual(await promiseAllSettled([]), []);
});

test("abort during backoff removes the pending timer and prevents a second call", async () => {
  const owner = new AbortController();
  let calls = 0;
  const result = retry(async () => { calls++; throw 503; }, owner.signal, 1500,
    e => e === 503, () => queueMicrotask(() => owner.abort()));
  await assert.rejects(result, {name:"AbortError"});
  assert.equal(calls, 1);
});

test("one transient retry succeeds, a second 503 escapes and invalid data never retries", async () => {
  for (const status of [200, 503, 422]) {
    let calls = 0;
    const result = retry(async n => {
      calls++;
      if (status === 422) throw Error("invalid");
      if (n === 1 || status === 503) throw Error("503");
      return "ok";
    }, new AbortController().signal, 0, e => e.message === "503", () => {});
    if (status === 200) assert.equal(await result, "ok");
    else await assert.rejects(result, status === 422 ? /invalid/ : /503/);
    assert.equal(calls, status === 422 ? 1 : 2);
  }
});

test("pre-abort and a late success from a transport ignoring cancellation", async () => {
  const owner = new AbortController();
  let calls = 0;
  const run = () => retry(async () => { calls++; return 1; }, owner.signal, 0, () => true, () => {});
  const pending = run();
  owner.abort();
  await assert.rejects(pending, {name:"AbortError"});
  await assert.rejects(run(), {name:"AbortError"});
  assert.equal(calls, 1);
});
