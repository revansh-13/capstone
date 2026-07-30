/// <reference types="vitest" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  root: ".",
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:3001",
    },
  },
  build: {
    outDir: "dist/client",
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["src/client/tests/setup.ts"],
    include: ["src/client/**/*.test.{ts,tsx}"],
  },
});
