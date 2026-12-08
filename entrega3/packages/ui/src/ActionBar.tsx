import type { ReactNode } from "react";

/** Ubica la acción principal siempre en el mismo lugar: fija abajo en móvil (pulgar) y al final del formulario en escritorio. */
export function ActionBar({ children }: { children: ReactNode }) {
  return <div className="barra-accion">{children}</div>;
}
