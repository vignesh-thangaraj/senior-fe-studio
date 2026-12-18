import { CommonModule } from "@angular/common";
import { HttpClient, HttpParams } from "@angular/common/http";
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { ActivatedRoute, Router } from "@angular/router";
import { API_BASE_URL, type GridResponse, type GridRow } from "@senior-fe/contracts";
import { catchError, of, switchMap, tap } from "rxjs";

@Component({
  selector: "app-shared-grid",
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section style="display:grid; gap:14px;">
      <header style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <h1 style="margin:0; font-size:20px;">Shared Server-Side Grid (Angular v19 · OnPush + Signals + RxJS)</h1>
          <p style="margin:4px 0 0; color:#94a3b8; font-size:13px;">URL-driven filters talking to NestJS :3000 with switchMap cancellation.</p>
        </div>
        <span data-testid="app-badge" style="padding:4px 10px; border-radius:999px; border:1px solid #334155; font-size:12px;">Angular :4200</span>
      </header>

      <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center;">
        <input
          data-testid="grid-search"
          type="search"
          placeholder="Filter by ID, name, or owner..."
          [value]="search()"
          (input)="onSearch($any($event.target).value)"
          style="min-width:240px;"
        />
        <select
          data-testid="grid-status"
          [value]="status()"
          (change)="onStatus($any($event.target).value)"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="blocked">Blocked</option>
          <option value="completed">Completed</option>
        </select>
        <span data-testid="grid-meta" style="color:#94a3b8; font-size:12px;">
          @if (loading()) { Loading... } @else { {{ total() }} matching row(s) }
        </span>
      </div>

      @if (error()) {
        <div data-testid="grid-error" style="padding:12px; border:1px solid #ef4444; border-radius:8px; display:flex; justify-content:space-between; align-items:center;">
          <span>{{ error() }}</span>
          <button data-testid="grid-retry" type="button" (click)="reload()">Retry</button>
        </div>
      }

      <table data-testid="grid-table">
        <thead>
          <tr><th>ID</th><th>Name</th><th>Owner</th><th>Status</th><th>Amount</th><th>Ver</th></tr>
        </thead>
        <tbody>
          @for (row of rows(); track row.id) {
            <tr data-testid="grid-row" [attr.data-row-id]="row.id">
              <td>{{ row.id }}</td>
              <td>{{ row.name }}</td>
              <td>{{ row.owner }}</td>
              <td>{{ row.status }}</td>
              <td>{{ row.amount | number }}</td>
              <td>v{{ row.version }}</td>
            </tr>
          } @empty {
            <tr><td colspan="6" style="color:#94a3b8;">No matching rows.</td></tr>
          }
        </tbody>
      </table>
    </section>
  `,
})
export class SharedGridComponent {
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly search = signal("");
  readonly status = signal("all");
  readonly rows = signal<GridRow[]>([]);
  readonly total = signal(0);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  constructor() {
    this.route.queryParamMap
      .pipe(
        tap((params) => {
          this.search.set(params.get("search") ?? "");
          this.status.set(params.get("status") ?? "all");
          this.loading.set(true);
          this.error.set(null);
        }),
        switchMap((params) => {
          let httpParams = new HttpParams()
            .set("search", params.get("search") ?? "")
            .set("status", params.get("status") ?? "all");
          if (params.get("delayMs")) httpParams = httpParams.set("delayMs", params.get("delayMs")!);
          if (params.get("failStatus")) httpParams = httpParams.set("failStatus", params.get("failStatus")!);

          return this.http.get<GridResponse>(`${API_BASE_URL}/grid`, { params: httpParams }).pipe(
            catchError((err) => {
              this.error.set(err?.error?.message || "Failed to load grid rows.");
              this.loading.set(false);
              return of(null);
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((res) => {
        if (!res) return;
        this.rows.set(res.items);
        this.total.set(res.total);
        this.loading.set(false);
      });
  }

  onSearch(val: string) {
    this.router.navigate([], { queryParams: { search: val || null }, queryParamsHandling: "merge" });
  }

  onStatus(val: string) {
    this.router.navigate([], { queryParams: { status: val === "all" ? null : val }, queryParamsHandling: "merge" });
  }

  reload() {
    this.router.navigate([], { queryParams: { _r: Date.now() }, queryParamsHandling: "merge" });
  }
}
