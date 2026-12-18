import { z } from "zod";

export const RowStatusSchema = z.enum(["active", "pending", "blocked", "completed"]);
export type RowStatus = z.infer<typeof RowStatusSchema>;

export const RoleSchema = z.enum(["viewer", "editor", "admin"]);
export type UserRole = z.infer<typeof RoleSchema>;

export const GridQuerySchema = z.object({
  search: z.string().trim().default(""),
  status: z.union([z.literal("all"), RowStatusSchema]).default("all"),
  sortBy: z.enum(["id", "name", "amount", "updatedAt"]).default("id"),
  sortDir: z.enum(["asc", "desc"]).default("asc"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  // Deterministic chaos controls for reproducing races & failures identically in Angular + React
  delayMs: z.coerce.number().int().min(0).max(10_000).default(0),
  failStatus: z.coerce.number().int().optional(),
});
export type GridQuery = z.infer<typeof GridQuerySchema>;

export const GridRowSchema = z.object({
  id: z.string(),
  name: z.string().min(3, "Name must be at least 3 characters"),
  owner: z.string().min(2, "Owner is required"),
  status: RowStatusSchema,
  amount: z.number().min(0, "Amount cannot be negative"),
  version: z.number().int().min(1),
  updatedAt: z.string(),
});
export type GridRow = z.infer<typeof GridRowSchema>;

export const GridResponseSchema = z.object({
  items: z.array(GridRowSchema),
  total: z.number().int().min(0),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
  requestId: z.string(),
  servedAt: z.string(),
});
export type GridResponse = z.infer<typeof GridResponseSchema>;

export const UpdateRowSchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters"),
  owner: z.string().trim().min(2, "Owner must be at least 2 characters"),
  status: RowStatusSchema,
  amount: z.number().min(0, "Amount must be >= 0"),
  version: z.number().int().min(1),
});
export type UpdateRowDto = z.infer<typeof UpdateRowSchema>;

export const ApiErrorSchema = z.object({
  statusCode: z.number().int(),
  code: z.string(),
  message: z.string(),
  fieldErrors: z.record(z.string()).optional(),
});
export type ApiError = z.infer<typeof ApiErrorSchema>;

export const SseChunkSchema = z.object({
  id: z.string(),
  type: z.enum(["token", "tool_start", "tool_done", "citation", "done", "error"]),
  delta: z.string().optional(),
  tool: z.string().optional(),
  citation: z
    .object({
      index: z.number().int(),
      source: z.string(),
      excerpt: z.string(),
    })
    .optional(),
});
export type SseChunk = z.infer<typeof SseChunkSchema>;

export const HitlActionSchema = z.object({
  id: z.string(),
  title: z.string(),
  summary: z.string(),
  diffPreview: z.string(),
  status: z.enum(["pending", "approved", "rejected"]),
  version: z.number().int().min(1),
  decidedBy: z.string().nullable(),
});
export type HitlAction = z.infer<typeof HitlActionSchema>;

export const API_BASE_URL = "http://localhost:3000/api";
