import { defineConfig } from "@playwright/test";

const target = (process.env.APP_TARGET || "react").toLowerCase();
const baseURL = target === "angular" ? "http://localhost:4200" : "http://localhost:5173";

export default defineConfig({
  testDir: "..",
  testMatch: ["e2e/**/*.spec.ts", "topics/*/e2e/*.spec.ts"],
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL,
    trace: "on-first-retry",
  },
});
