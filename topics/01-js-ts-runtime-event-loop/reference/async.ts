// Settle in input order, even if the first item finishes last.
export function promiseAllSettled<T>(inputs: Iterable<T | PromiseLike<T>>):
  Promise<PromiseSettledResult<Awaited<T>>[]> {
  return Promise.all(Array.from(inputs, input =>
    Promise.resolve(input).then(
      value => ({ status: "fulfilled" as const, value }),
      (reason: unknown) => ({ status: "rejected" as const, reason }),
    )));
}

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", cancel);
      resolve();
    }, ms);
    function cancel() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    signal.addEventListener("abort", cancel, { once: true });
  });
}

export async function retry<T>(
  request: (attempt: number, signal: AbortSignal) => Promise<T>,
  signal: AbortSignal,
  delay: number,
  retryable: (error: unknown) => boolean,
  onWait: () => void,
): Promise<T> {
  signal.throwIfAborted();
  try {
    const value = await request(1, signal);
    signal.throwIfAborted();
    return value;
  } catch (error) {
    signal.throwIfAborted();
    if (!retryable(error)) throw error;
  }
  onWait();
  await wait(delay, signal);
  signal.throwIfAborted();
  const value = await request(2, signal);
  signal.throwIfAborted();
  return value;
}
