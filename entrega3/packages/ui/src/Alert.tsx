import type { ReactNode } from "react";

const ICONOS = { error: "⚠", exito: "✓", info: "ℹ" } as const;

/** Aviso con ícono + texto (el color nunca es la única señal) y anuncio para lectores de pantalla. */
export function Alert({ tipo, children }: { tipo: keyof typeof ICONOS; children: ReactNode }) {
  return (
    <div className={`aviso aviso--${tipo}`} role={tipo === "error" ? "alert" : "status"} aria-live="polite">
      <span aria-hidden="true">{ICONOS[tipo]}</span>
      <div>{children}</div>
    </div>
  );
}
