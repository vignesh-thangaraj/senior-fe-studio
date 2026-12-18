// The trace is independent of framework rendering and network latency.
export function probe(report: (trace: string) => void, sample: (timer: Promise<void>) => Promise<void>) {
  let ready = false;
  let disposed = false;
  const log = ["stack"];
  function mark(event: string) {
    log.push(event);
    if (!disposed) report(log.join(" → "));
  }
  let timeout: ReturnType<typeof setTimeout> | undefined;
  const timer = new Promise<void>(resolve => {
    timeout = setTimeout(() => {
      ready = true;
      mark("timer");
      resolve();
    }, 0);
  });
  Promise.resolve().then(() => mark("promise"));
  const frame = requestAnimationFrame(() => mark("frame"));
  sample(timer).then(() => mark(ready ? "ready" : "early"));
  report(log[0]);
  return () => { disposed = true; clearTimeout(timeout); cancelAnimationFrame(frame); };
}
