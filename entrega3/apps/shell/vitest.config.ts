import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const falso = (n: string) => fileURLToPath(new URL(`./tests/remotos/${n}.tsx`, import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "mfe_activacion/App": falso("activacion"),
      "mfe_autogestion/App": falso("autogestion"),
      "mfe_inscripciones/App": falso("inscripciones"),
    },
  },
  test: { environment: "jsdom", globals: true, setupFiles: ["./tests/setup.ts"], include: ["tests/**/*.test.{ts,tsx}"] },
});
