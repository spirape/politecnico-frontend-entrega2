// Adaptador de navegación del remote (reemplaza a next/navigation de la Entrega 2).
// Navega SOLO dentro del propio dominio y con rutas relativas al punto de montaje,
// así el shell puede montar el microfrontend en /activar, /alta o donde decida.
import { useMemo } from "react";
import { useNavigate } from "react-router";

export interface Navegacion {
  push(paso: string): void;
  replace(paso: string): void;
}

export function useNavegacion(): Navegacion {
  const navigate = useNavigate();
  return useMemo(
    () => ({
      push: (paso: string) => navigate(`../${paso}`, { relative: "path" }),
      replace: (paso: string) => navigate(`../${paso}`, { relative: "path", replace: true }),
    }),
    [navigate],
  );
}
