import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  envDir: false,
  resolve: {
    alias: {
      "dotenv/config": fileURLToPath(new URL("./tests/noop.js", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    fileParallelism: false,
    setupFiles: ["./tests/setup.js"],
    hookTimeout: 180_000,
  },
});
