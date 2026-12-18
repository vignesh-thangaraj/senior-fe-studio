#!/usr/bin/env node
/**
 * Zero-dependency runner launching the shared NestJS API (:3000),
 * Angular v19 workbench (:4200), and React Vite workbench (:5173) together.
 */
import { spawn } from "node:child_process";

const procs = [
  { name: "api", args: ["run", "dev:api"] },
  { name: "angular", args: ["run", "dev:angular"] },
  { name: "react", args: ["run", "dev:react"] },
].map(({ name, args }) => {
  const child = spawn("npm", args, { stdio: "inherit", shell: process.platform === "win32" });
  child.on("exit", (code) => {
    if (code && code !== 0) console.error(`[${name}] exited with code ${code}`);
  });
  return child;
});

function shutdown() {
  for (const p of procs) {
    try { p.kill("SIGTERM"); } catch {}
  }
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
