// PUNTO DE ENTRADA FEDERADO de mfe-autogestion. Rutas propias del dominio: ingresar y panel.
import { Suspense, useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Ingreso } from "./view/Ingreso";
import { PanelAutogestion } from "./view/PanelAutogestion";

export default function App() {
  const [cliente] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 30_000 } } }));
  return (
    <QueryClientProvider client={cliente}>
      <div data-mfe="autogestion">
        <Routes>
          <Route index element={<Navigate to="panel" replace />} />
          <Route path="ingresar" element={<Ingreso />} />
          <Route path="panel" element={<Suspense fallback={null}><PanelAutogestion /></Suspense>} />
        </Routes>
      </div>
    </QueryClientProvider>
  );
}
