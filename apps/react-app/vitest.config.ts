import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@senior-fe/contracts": path.resolve(__dirname, "../../packages/contracts/src/index.ts"),
      "@topics": path.resolve(__dirname, "../../topics"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["src/**/*.test.tsx", "../../topics/*/react/**/*.test.tsx"],
  },
});
