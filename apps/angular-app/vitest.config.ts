import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@senior-fe/contracts": path.resolve(__dirname, "../../packages/contracts/src/index.ts"),
      "@topics": path.resolve(__dirname, "../../topics"),
    },
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.spec.ts", "../../topics/*/angular/**/*.spec.ts"],
  },
});
