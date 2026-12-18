import { useState } from "react";

/**
 * {{ID}} React Starter — {{TITLE}}
 * Auto-mounted at: http://localhost:5173/topics/{{SLUG}}
 *
 * Must expose the exact same `data-testid` contract as `angular/lab.component.ts`.
 * Implement the fix without peeking at `./reference/LabPage.tsx`, then verify with
 * `npm run test:react` and `npm run e2e:react`.
 */
export default function LabPage() {
  const [status] = useState("TODO: implement {{ID}} React starter reproducing target failure");

  return (
    <section data-testid="topic-lab-root" style={{ display: "grid", gap: 12 }}>
      <header>
        <h1 style={{ margin: 0, fontSize: 20 }}>{{ID}} · {{TITLE}} (React)</h1>
        <p style={{ margin: "4px 0 0", color: "#94a3b8" }}>{{PROOF_OF_DEPTH}}</p>
      </header>
      <div data-testid="lab-status">{status}</div>
    </section>
  );
}
