// PUNTO DE ENTRADA FEDERADO de mfe-inscripciones (dominio nuevo de la Entrega 3).
import { useState } from "react";
import { Route, Routes } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Catalogo } from "./view/Catalogo";

export default function App() {
  const [cliente] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 10_000 } } }));
  return (
    <QueryClientProvider client={cliente}>
      <div data-mfe="inscripciones">
        <Routes>
          <Route index element={<Catalogo />} />
        </Routes>
      </div>
    </QueryClientProvider>
  );
}
