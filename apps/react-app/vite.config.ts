import { defineConfig } from "vite";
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
  server: {
    port: 5173,
    fs: {
      allow: [path.resolve(__dirname, "../..")],
    },
  },
});
