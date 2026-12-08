import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { federation } from "@module-federation/vite";
import { compartidos } from "../../federation.shared";

// Microfrontend remoto "mfe_inscripciones". Expone ./App; el shell lo monta bajo su ruta.
// BASE: URL pública del remote (en GitHub Pages, /<repo>/mfe-inscripciones/).
const base = process.env.BASE ?? "http://localhost:5173/";

export default defineConfig({
  base,
  plugins: [
    react(),
    federation({
      name: "mfe_inscripciones",
      filename: "remoteEntry.js",
      exposes: { "./App": "./src/App.tsx" },
      shared: compartidos,
      dts: false,
    }),
  ],
  server: { port: 5173, strictPort: true, origin: "http://localhost:5173", cors: true },
  preview: { port: 5173, strictPort: true, cors: true },
  build: { target: "esnext" },
});
