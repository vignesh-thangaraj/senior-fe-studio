import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { firstValueFrom, fromEvent, takeUntil } from "rxjs";
import { GridResponseSchema } from "@senior-fe/contracts";
import { backoff, describe, probe, url, type Filter, type View } from "../../scenario";
import { retry } from "../../reference/async";

@Component({
  selector: "fe01-reference",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section data-testid="topic-lab-root" style="max-width:680px;display:grid;gap:16px">
      <header>
        <small style="color:#5eead4">FE-01 / ANGULAR / REFERENCE</small>
        <h1>Which filter wins?</h1>
        <p>Start A. When its retry is scheduled, choose B within 1.5 seconds. Watch until pending reaches zero.</p>
      </header>
      <div>
        <button data-testid="blocked" (click)="start('blocked')">A · Blocked</button>
        <button data-testid="active" (click)="start('active')">B · Active</button>
        <button data-testid="clear" (click)="clear()">Clear</button>
      </div>
      <div style="padding:18px;background:#1e293b;border-radius:12px">
        <strong data-testid="lab-status" aria-live="polite">{{ describe(view()) }}</strong>
        <p>Pending <b data-testid="pending">{{ pending() }}</b> · HTTP attempts <b data-testid="attempts">{{ attempts() }}</b></p>
      </div>
      <h2>When is the timer ready?</h2>
      <p>Predict the order of the promise, timer and next animation frame. Watch when the reader samples the flag.</p>
      <button data-testid="probe" (click)="trace()">Run queue probe</button>
      <output data-testid="trace">{{ events() }}</output>
    </section>
  `,
})
export class LabComponent {
  private owner?: AbortController;
  private readonly http = inject(HttpClient);
  readonly describe = describe;
  readonly view = signal<View>({ kind: "idle" });
  readonly pending = signal(0);
  readonly attempts = signal(0);
  readonly events = signal("Waiting for a run");
  private stopTrace?: () => void;

  clear() {
    this.owner?.abort();
    this.view.set({ kind: "idle" });
  }

  trace() {
    this.stopTrace?.();
    this.stopTrace = probe(line => this.events.set(line), timer => timer);
  }

  async start(filter: Filter) {
    this.owner?.abort();
    this.owner = new AbortController();
    const { signal } = this.owner;
    this.pending.update(n => n + 1);
    this.view.set({ kind: "loading", filter });
    const read = async (attempt: number, lifetime: AbortSignal) => {
      this.attempts.update(n => n + 1);
      const raw = await firstValueFrom(this.http.get<unknown>(url(filter, attempt)).pipe(
        takeUntil(fromEvent(lifetime, "abort")),
      ));
      return GridResponseSchema.parse(raw);
    };
    try {
      const grid = await retry(read, signal, backoff,
        error => error instanceof HttpErrorResponse && error.status === 503,
        () => this.view.set({ kind: "waiting", filter }));
      if (!signal.aborted) this.view.set({ kind: "result", filter, grid });
    } catch {
      if (!signal.aborted) this.view.set({ kind: "error", message: "Cannot load orders" });
    } finally {
      this.pending.update(n => n - 1);
    }
  }

  ngOnDestroy() {
    this.stopTrace?.();
    this.owner?.abort();
  }
}
