import { useEffect, useRef, useState } from "react";
import { type GridResponse } from "@senior-fe/contracts";
import { backoff, describe, probe, url, type Filter, type View } from "../scenario";
import Solution from "./reference/LabPage";

type Action = { type: "choose"; filter: Filter } | { type: "reset" };
type Props = { send: (action: Action) => void };

function Filters({ send }: Props) {
  return <div>
    <button data-testid="blocked" onClick={() => send({ type: "choose", filter: "blocked" })}>A · Blocked</button>{" "}
    <button data-testid="active" onClick={() => send({ type: "choose", filter: "active" })}>B · Active</button>{" "}
    <button data-testid="clear" onClick={() => send({ type: "reset" })}>Clear</button>
  </div>;
}

export default function LabPage() {
  return new URLSearchParams(location.search).has("reference") ? <Solution /> : <Starter />;
}

function Starter() {
  const [view, setView] = useState<View>({ kind: "idle" });
  const [pending, setPending] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [events, setEvents] = useState("Waiting for a run");
  const stopTrace = useRef<(() => void) | undefined>(undefined);

  useEffect(() => () => {
    stopTrace.current?.();
  }, []);

  function trace() {
    stopTrace.current?.();
    stopTrace.current = probe(setEvents, () => Promise.resolve());
  }

  async function start(action: Action) {
    if (action.type === "reset") {
      setView({ kind: "idle" });
      return;
    }
    const { filter } = action;
    setPending(n => n + 1);
    setView({ kind: "loading", filter });
    const read = async (attempt: number) => {
      setAttempts(n => n + 1);
      const response = await fetch(url(filter, attempt));
      if (!response.ok) throw response.status;
      return response.json() as Promise<GridResponse>;
    };
    try {
      const grid = await read(1).catch(async (error: unknown) => {
        if (error !== 503) throw error;
        setView({ kind: "waiting", filter });
        await new Promise(resolve => setTimeout(resolve, backoff));
        return read(2);
      });
      setView({ kind: "result", filter, grid });
    } catch {
      setView({ kind: "error", message: "Cannot load orders" });
    } finally {
      setPending(n => n - 1);
    }
  }

  return (
    <section data-testid="topic-lab-root" style={{ maxWidth: 680, display: "grid", gap: 16 }}>
      <header>
        <small style={{ color: "#5eead4" }}>FE-01 / REACT / STARTER</small>
        <h1>Which filter wins?</h1>
        <p>Start A. When its retry is scheduled, choose B within 1.5 seconds. Watch until pending reaches zero.</p>
      </header>
      <Filters send={event => void start(event)} />
      <div style={{ padding: 18, background: "#1e293b", borderRadius: 12 }}>
        <strong data-testid="lab-status" aria-live="polite">{describe(view)}</strong>
        <p>Pending <b data-testid="pending">{pending}</b> · HTTP attempts <b data-testid="attempts">{attempts}</b></p>
      </div>
      <h2>When is the timer ready?</h2>
      <p>Predict the order of the promise, timer and next animation frame. Watch when the reader samples the flag.</p>
      <button data-testid="probe" onClick={trace}>Run queue probe</button>
      <output data-testid="trace">{events}</output>
    </section>
  );
}
