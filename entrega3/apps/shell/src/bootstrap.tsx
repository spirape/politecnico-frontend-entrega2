// Arranque del shell: primero el BFF simulado (MSW), después la aplicación.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { iniciarBffSimulado } from "@portal/bff-simulado";
import "@portal/ui/base.css";
import { App } from "./App";

const base = import.meta.env.BASE_URL; // "/" en local, "/<repo>/" en GitHub Pages

iniciarBffSimulado(`${base}mockServiceWorker.js`).then(() => {
  createRoot(document.getElementById("raiz")!).render(
    <StrictMode>
      <BrowserRouter basename={base.replace(/\/$/, "")}>
        <App />
      </BrowserRouter>
    </StrictMode>,
  );
});
