// MODO INDEPENDIENTE: el equipo del dominio desarrolla y prueba su microfrontend sin el shell.
// Arranca su propio BFF simulado y monta la App bajo la misma ruta que usa el shell.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { escuchar } from "@portal/contratos";
import { iniciarBffSimulado } from "@portal/bff-simulado";
import "@portal/ui/base.css";
import App from "./App";

// En modo independiente no hay shell: los eventos solo se registran en la consola.
for (const ev of ["portal:navegar", "portal:sesion-cambiada", "portal:cuenta-activada", "portal:inscripcion-creada"] as const) {
  escuchar(ev, (d) => console.info("[mfe-inscripciones] evento", ev, d));
}

iniciarBffSimulado(`${import.meta.env.BASE_URL}mockServiceWorker.js`).then(() => {
  createRoot(document.getElementById("raiz")!).render(
    <StrictMode>
      <BrowserRouter basename={new URL(import.meta.env.BASE_URL, location.href).pathname.replace(/\/$/, "")}>
        <header className="encabezado"><span className="marca">poli<span>natación</span></span><span className="texto-sec">mfe-inscripciones · modo independiente</span></header>
        <Routes>
          <Route path="/inscripciones/*" element={<App />} />
          <Route path="*" element={<Navigate to="/inscripciones" replace />} />
        </Routes>
      </BrowserRouter>
    </StrictMode>,
  );
});
