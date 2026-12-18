import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from "@nestjs/common";
import {
  GridQuerySchema,
  UpdateRowSchema,
  type GridResponse,
  type GridRow,
  type HitlAction,
  type RowStatus,
} from "@senior-fe/contracts";

function makeSeedRows(): GridRow[] {
  const owners = ["Ananya", "Vignesh", "Karthik", "Priya", "Rohan", "Meera"];
  const statuses: RowStatus[] = ["active", "pending", "blocked", "completed"];
  const names = [
    "Settlement Batch Alpha",
    "Carrier Invoice Sync",
    "Order Book Feed APAC",
    "Margin Risk Rebalance",
    "Customs Manifest Audit",
    "Pricing Engine Cache",
    "Webhook Retry Worker",
    "KYC Document Indexing",
    "Container ETA Tracker",
    "Treasury Payout Queue",
    "MCP Jenkins Deploy Gate",
    "RAG Citation Evaluator",
    "Vendor SLA Monitor",
    "FX Hedge Reconciliation",
    "Shipment Delay Triage",
    "Tenant RLS Policy Sync",
    "Audit Trail Archiver",
    "Live Quote Aggregator",
  ];

  return names.map((name, i) => ({
    id: `ORD-${1001 + i}`,
    name,
    owner: owners[i % owners.length],
    status: statuses[i % statuses.length],
    amount: (i + 1) * 1250,
    version: 1,
    updatedAt: new Date(Date.UTC(2026, 11, 1 + i, 9, 0, 0)).toISOString(),
  }));
}

function makeSeedHitl(): HitlAction[] {
  return [
    {
      id: "HITL-01",
      title: "Approve Production Index Migration",
      summary: "Agent proposed adding composite index (tenant_id, status, updated_at) concurrently.",
      diffPreview: "+ CREATE INDEX CONCURRENTLY idx_orders_tenant_status ON orders(tenant_id, status, updated_at);",
      status: "pending",
      version: 1,
      decidedBy: null,
    },
    {
      id: "HITL-02",
      title: "Retry 14 Dead-Letter Webhook Deliveries",
      summary: "Customer endpoint recovered after 12m outage; replay idempotent events.",
      diffPreview: "~ REPLAY 14 events from dlq_webhooks WHERE tenant_id = 'acme-corp' (idempotency_key preserved)",
      status: "pending",
      version: 1,
      decidedBy: null,
    },
  ];
}

@Injectable()
export class GridService {
  private rows: GridRow[] = makeSeedRows();
  private hitlActions: HitlAction[] = makeSeedHitl();
  private seq = 0;
  private refreshCount = 0;
  private currentAccessToken = "token-v1";

  resetAll(): { reset: true; rowCount: number } {
    this.rows = makeSeedRows();
    this.hitlActions = makeSeedHitl();
    this.seq = 0;
    this.refreshCount = 0;
    this.currentAccessToken = "token-v1";
    return { reset: true, rowCount: this.rows.length };
  }

  queryGrid(rawQuery: Record<string, unknown>): GridResponse {
    const q = GridQuerySchema.parse(rawQuery);
    this.seq += 1;

    let filtered = [...this.rows];
    if (q.search) {
      const needle = q.search.toLowerCase();
      filtered = filtered.filter(
        (r) =>
          r.id.toLowerCase().includes(needle) ||
          r.name.toLowerCase().includes(needle) ||
          r.owner.toLowerCase().includes(needle),
      );
    }
    if (q.status !== "all") {
      filtered = filtered.filter((r) => r.status === q.status);
    }

    filtered.sort((a, b) => {
      const mul = q.sortDir === "desc" ? -1 : 1;
      if (q.sortBy === "amount") return (a.amount - b.amount) * mul;
      return String(a[q.sortBy]).localeCompare(String(b[q.sortBy])) * mul;
    });

    const total = filtered.length;
    const start = (q.page - 1) * q.pageSize;
    const items = filtered.slice(start, start + q.pageSize);

    return {
      items,
      total,
      page: q.page,
      pageSize: q.pageSize,
      requestId: `req-${this.seq}`,
      servedAt: new Date().toISOString(),
    };
  }

  updateRow(
    id: string,
    body: unknown,
    role: string = "editor",
    options: { forceValidationFail?: boolean; forceConflict?: boolean } = {},
  ): GridRow {
    // Independent backend RBAC check (never trust client-side route guards alone!)
    if (role !== "editor" && role !== "admin") {
      throw new ForbiddenException({
        statusCode: 403,
        code: "FORBIDDEN_ROLE",
        message: `Role "${role}" is not permitted to modify grid rows (editor or admin required).`,
      });
    }

    const idx = this.rows.findIndex((r) => r.id === id);
    if (idx === -1) {
      throw new NotFoundException({ statusCode: 404, code: "ROW_NOT_FOUND", message: `Row ${id} not found.` });
    }

    if (options.forceValidationFail) {
      throw new UnprocessableEntityException({
        statusCode: 422,
        code: "VALIDATION_FAILED",
        message: "Server rejected row update.",
        fieldErrors: { amount: "Amount exceeds automated risk limit for this tier." },
      });
    }

    const parsed = UpdateRowSchema.safeParse(body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "form";
        fieldErrors[key] = issue.message;
      }
      throw new UnprocessableEntityException({
        statusCode: 422,
        code: "VALIDATION_FAILED",
        message: "Validation failed on server.",
        fieldErrors,
      });
    }

    const existing = this.rows[idx];
    if (options.forceConflict || parsed.data.version !== existing.version) {
      throw new ConflictException({
        statusCode: 409,
        code: "VERSION_CONFLICT",
        message: `Row ${id} was modified concurrently (expected version ${existing.version}, received ${parsed.data.version}).`,
      });
    }

    const updated: GridRow = {
      ...existing,
      ...parsed.data,
      version: existing.version + 1,
      updatedAt: new Date().toISOString(),
    };
    this.rows[idx] = updated;
    return updated;
  }

  listHitl(): HitlAction[] {
    return this.hitlActions;
  }

  decideHitl(id: string, decision: "approved" | "rejected", version: number, actor = "operator"): HitlAction {
    const idx = this.hitlActions.findIndex((a) => a.id === id);
    if (idx === -1) throw new NotFoundException(`HITL action ${id} not found.`);
    const existing = this.hitlActions[idx];
    if (existing.version !== version) {
      throw new ConflictException({
        statusCode: 409,
        code: "HITL_CONFLICT",
        message: `Action ${id} was already decided (${existing.status} by ${existing.decidedBy}).`,
      });
    }
    const next: HitlAction = {
      ...existing,
      status: decision,
      version: existing.version + 1,
      decidedBy: actor,
    };
    this.hitlActions[idx] = next;
    return next;
  }

  refreshAccessToken(): { accessToken: string; refreshCount: number } {
    this.refreshCount += 1;
    this.currentAccessToken = `token-v${this.refreshCount + 1}`;
    return { accessToken: this.currentAccessToken, refreshCount: this.refreshCount };
  }

  getAuthTelemetry(): { currentAccessToken: string; refreshCount: number } {
    return { currentAccessToken: this.currentAccessToken, refreshCount: this.refreshCount };
  }
}
