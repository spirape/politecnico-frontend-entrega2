// PUNTO DE ENTRADA FEDERADO de mfe-activacion (lo que el shell carga con Module Federation).
// Contrato con el shell: se monta bajo una ruta con comodín (p. ej. "/activar/*"),
// usa el router del shell (React Router compartido como singleton) y tiene SU PROPIO
// QueryClient: la caché de un dominio no se mezcla con la de otro.
import { useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AsistenteActivacion } from "./view/AsistenteActivacion";

export default function App() {
  const [cliente] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 30_000 } } }));
  return (
    <QueryClientProvider client={cliente}>
      <div data-mfe="activacion">
        <Routes>
          <Route index element={<Navigate to="identificacion" replace />} />
          {/* Un solo elemento para todos los pasos: el ViewModel (y su máquina de estados) no se reinicia al cambiar de paso. */}
          <Route path=":paso" element={<AsistenteActivacion />} />
        </Routes>
      </div>
    </QueryClientProvider>
  );
}
