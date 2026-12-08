import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { federation } from "@module-federation/vite";
import { compartidos } from "../../federation.shared";

// Microfrontend remoto "mfe_autogestion". Expone ./App; el shell lo monta bajo su ruta.
// BASE: URL pública del remote (en GitHub Pages, /<repo>/mfe-autogestion/).
const base = process.env.BASE ?? "http://localhost:5172/";

export default defineConfig({
  base,
  plugins: [
    react(),
    federation({
      name: "mfe_autogestion",
      filename: "remoteEntry.js",
      exposes: { "./App": "./src/App.tsx" },
      shared: compartidos,
      dts: false,
    }),
  ],
  server: { port: 5172, strictPort: true, origin: "http://localhost:5172", cors: true },
  preview: { port: 5172, strictPort: true, cors: true },
  build: { target: "esnext" },
});
