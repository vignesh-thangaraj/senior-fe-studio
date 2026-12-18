import {
  Body,
  Controller,
  Get,
  Headers,
  HttpException,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request, Response } from "express";
import { GridService } from "./grid.service";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@Controller()
export class GridController {
  constructor(@Inject(GridService) private readonly grid: GridService) {}

  @Get("health")
  health() {
    return { ok: true, service: "@senior-fe/api", timestamp: new Date().toISOString() };
  }

  @Get("grid")
  async listGrid(@Query() query: Record<string, unknown>) {
    const delayMs = Math.min(10_000, Math.max(0, Number(query.delayMs) || 0));
    if (delayMs > 0) await sleep(delayMs);

    const failStatus = Number(query.failStatus);
    if (failStatus >= 400 && failStatus <= 599) {
      throw new HttpException(
        { statusCode: failStatus, code: "INJECTED_CHAOS_ERROR", message: `Injected HTTP ${failStatus} failure.` },
        failStatus,
      );
    }
    return this.grid.queryGrid(query);
  }

  @Patch("grid/:id")
  async patchRow(
    @Param("id") id: string,
    @Body() body: unknown,
    @Headers("x-role") role = "editor",
    @Query("delayMs") rawDelay?: string,
    @Query("failValidation") failValidation?: string,
    @Query("conflict") conflict?: string,
  ) {
    const delayMs = Math.min(10_000, Math.max(0, Number(rawDelay) || 0));
    if (delayMs > 0) await sleep(delayMs);
    return this.grid.updateRow(id, body, role, {
      forceValidationFail: failValidation === "true",
      forceConflict: conflict === "true",
    });
  }

  @Post("grid/reset")
  reset() {
    return this.grid.resetAll();
  }

  @Get("auth/me")
  async getMe(@Headers("authorization") authHeader?: string, @Headers("x-force-401") force401?: string) {
    const telemetry = this.grid.getAuthTelemetry();
    if (force401 === "true" || authHeader !== `Bearer ${telemetry.currentAccessToken}`) {
      throw new UnauthorizedException({
        statusCode: 401,
        code: "TOKEN_EXPIRED",
        message: "Access token expired; refresh required.",
      });
    }
    return { user: "vignesh", role: "editor", token: telemetry.currentAccessToken };
  }

  @Post("auth/refresh")
  async refresh(@Query("delayMs") rawDelay?: string) {
    const delayMs = Math.min(5_000, Math.max(0, Number(rawDelay) || 120));
    await sleep(delayMs);
    return this.grid.refreshAccessToken();
  }

  @Get("auth/refresh-count")
  refreshCount() {
    return this.grid.getAuthTelemetry();
  }

  @Get("hitl")
  listHitl() {
    return { items: this.grid.listHitl() };
  }

  @Post("hitl/:id/decision")
  decideHitl(
    @Param("id") id: string,
    @Body() body: { decision: "approved" | "rejected"; version: number; actor?: string },
  ) {
    return this.grid.decideHitl(id, body.decision, Number(body.version), body.actor || "operator");
  }

  @Get("ai/stream")
  async streamAi(
    @Query("prompt") prompt = "Summarize blocked orders",
    @Query("delayMs") rawDelay = "45",
    @Req() req: Request,
    @Res() res: Response,
  ) {
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    let closed = false;
    req.on("close", () => {
      closed = true;
    });

    const delayMs = Math.min(500, Math.max(5, Number(rawDelay) || 45));
    const events = [
      { id: "1", type: "tool_start", tool: "query_grid(status='blocked')" },
      { id: "2", type: "tool_done", tool: "query_grid -> 4 matching rows" },
      { id: "3", type: "token", delta: `Query: "${prompt}". ` },
      { id: "4", type: "token", delta: "Found 4 blocked orders totaling $42,000 [1]. " },
      { id: "5", type: "token", delta: "Recommend retrying dead-letter webhooks via HITL approval [2]." },
      { id: "6", type: "citation", citation: { index: 1, source: "GET /api/grid?status=blocked", excerpt: "ORD-1003, ORD-1007, ORD-1011, ORD-1015" } },
      { id: "7", type: "citation", citation: { index: 2, source: "HITL-02", excerpt: "Replay 14 idempotent webhook events" } },
      { id: "8", type: "done" },
    ];

    for (const ev of events) {
      if (closed) break;
      res.write(`id: ${ev.id}\ndata: ${JSON.stringify(ev)}\n\n`);
      await sleep(delayMs);
    }
    if (!closed) res.end();
  }
}
