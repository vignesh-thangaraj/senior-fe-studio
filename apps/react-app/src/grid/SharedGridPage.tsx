import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { API_BASE_URL, type GridResponse } from "@senior-fe/contracts";

export function SharedGridPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const status = searchParams.get("status") ?? "all";
  const delayMs = searchParams.get("delayMs") ?? "";
  const failStatus = searchParams.get("failStatus") ?? "";

  const query = useQuery<GridResponse>({
    queryKey: ["grid", { search, status, delayMs, failStatus }],
    queryFn: async ({ signal }) => {
      const qs = new URLSearchParams({ search, status });
      if (delayMs) qs.set("delayMs", delayMs);
      if (failStatus) qs.set("failStatus", failStatus);
      const res = await fetch(`${API_BASE_URL}/grid?${qs.toString()}`, { signal });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || `HTTP ${res.status}`);
      }
      return res.json();
    },
  });

  const updateParam = (key: string, value: string, emptyVal = "") => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === emptyVal) next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  };

  return (
    <section style={{ display: "grid", gap: 14 }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 20 }}>Shared Server-Side Grid (React 19 · TanStack Query + AbortSignal)</h1>
          <p style={{ margin: "4px 0 0", color: "#94a3b8", fontSize: 13 }}>
            URL-driven filters talking to NestJS :3000 with queryKey &amp; AbortSignal cancellation.
          </p>
        </div>
        <span data-testid="app-badge" style={{ padding: "4px 10px", borderRadius: 999, border: "1px solid #334155", fontSize: 12 }}>
          React :5173
        </span>
      </header>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
        <input
          data-testid="grid-search"
          type="search"
          placeholder="Filter by ID, name, or owner..."
          value={search}
          onChange={(e) => updateParam("search", e.target.value)}
          style={{ minWidth: 240 }}
        />
        <select
          data-testid="grid-status"
          value={status}
          onChange={(e) => updateParam("status", e.target.value, "all")}
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="blocked">Blocked</option>
          <option value="completed">Completed</option>
        </select>
        <span data-testid="grid-meta" style={{ color: "#94a3b8", fontSize: 12 }}>
          {query.isFetching ? "Loading..." : `${query.data?.total ?? 0} matching row(s)`}
        </span>
      </div>

      {query.isError && (
        <div
          data-testid="grid-error"
          style={{ padding: 12, border: "1px solid #ef4444", borderRadius: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}
        >
          <span>{(query.error as Error).message}</span>
          <button data-testid="grid-retry" type="button" onClick={() => query.refetch()}>
            Retry
          </button>
        </div>
      )}

      <table data-testid="grid-table">
        <thead>
          <tr><th>ID</th><th>Name</th><th>Owner</th><th>Status</th><th>Amount</th><th>Ver</th></tr>
        </thead>
        <tbody>
          {query.data?.items?.length ? (
            query.data.items.map((row) => (
              <tr key={row.id} data-testid="grid-row" data-row-id={row.id}>
                <td>{row.id}</td>
                <td>{row.name}</td>
                <td>{row.owner}</td>
                <td>{row.status}</td>
                <td>{row.amount.toLocaleString()}</td>
                <td>v{row.version}</td>
              </tr>
            ))
          ) : (
            <tr><td colSpan={6} style={{ color: "#94a3b8" }}>No matching rows.</td></tr>
          )}
        </tbody>
      </table>
    </section>
  );
}
