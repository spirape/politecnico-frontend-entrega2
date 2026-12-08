import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { federation } from "@module-federation/vite";
import { compartidos } from "../../federation.shared";

// Shell (host). Las URL de los remotes se inyectan por entorno: en local cada remote corre en su
// puerto; en GitHub Pages cada uno vive en su propia carpeta y se despliega por separado.
const base = process.env.BASE ?? "/";
const url = (variable: string, local: string) => process.env[variable] ?? local;

const remotos = {
  mfe_activacion: url("URL_MFE_ACTIVACION", "http://localhost:5171/"),
  mfe_autogestion: url("URL_MFE_AUTOGESTION", "http://localhost:5172/"),
  mfe_inscripciones: url("URL_MFE_INSCRIPCIONES", "http://localhost:5173/"),
};

export default defineConfig({
  base,
  plugins: [
    react(),
    federation({
      name: "shell",
      remotes: Object.fromEntries(
        Object.entries(remotos).map(([nombre, raiz]) => [
          nombre,
          { type: "module", name: nombre, entry: `${raiz}remoteEntry.js`, entryGlobalName: nombre, shareScope: "default" },
        ]),
      ),
      shared: compartidos,
      dts: false,
    }),
  ],
  server: { port: 5170, strictPort: true },
  preview: { port: 5170, strictPort: true },
  build: { target: "esnext" },
});
