import "reflect-metadata";
import test from "node:test";
import assert from "node:assert/strict";
import { NestFactory } from "@nestjs/core";
import { GridResponseSchema } from "@senior-fe/contracts";
import { AppModule } from "../src/app.module.ts";

test("the running grid endpoint serves filtered results after an injected failure", async t => {
  const app = await NestFactory.create(AppModule, { logger: false, abortOnError: false });
  t.after(async () => { await app.close(); });
  app.setGlobalPrefix("api");
  await app.listen(0, "127.0.0.1");
  const base = await app.getUrl();
  const grid = (query: string) => fetch(base + "/api/grid?" + query);
  const busy = await grid("status=blocked&delayMs=1&failStatus=503");
  assert.equal(busy.status, 503);
  await busy.text();
  for (const status of ["active", "blocked"]) {
    const response = await grid("status=" + status);
    assert.equal(response.status, 200);
    const result = GridResponseSchema.parse(await response.json());
    assert.ok(result.items.length > 0);
    assert.ok(result.items.every(row => row.status === status));
  }
});
