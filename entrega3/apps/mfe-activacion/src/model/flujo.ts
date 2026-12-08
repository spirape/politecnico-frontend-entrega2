// MODELO · Máquina de estados del asistente (misma que en la Entrega 1).
// Es una función pura: no sabe de React, de la URL ni de la red. Por eso se prueba sola.
export const PASOS = ["identificacion", "pin", "recuperacion", "clave"] as const;
export type PasoFormulario = (typeof PASOS)[number];
export type Paso = PasoFormulario | "activa" | "bloqueado";

export type Evento =
  | { tipo: "DOC_VALIDO" }
  | { tipo: "PIN_OK" }
  | { tipo: "BLOQUEO" }
  | { tipo: "GUARDADO" }
  | { tipo: "ACTIVADA" }
  | { tipo: "VOLVER" };

export function flujo(paso: Paso, ev: Evento): Paso {
  switch (paso) {
    case "identificacion":
      return ev.tipo === "DOC_VALIDO" ? "pin" : paso;
    case "pin":
      if (ev.tipo === "PIN_OK") return "recuperacion";
      if (ev.tipo === "BLOQUEO") return "bloqueado";
      if (ev.tipo === "VOLVER") return "identificacion";
      return paso;
    case "recuperacion":
      if (ev.tipo === "GUARDADO") return "clave";
      if (ev.tipo === "VOLVER") return "pin";
      return paso;
    case "clave":
      if (ev.tipo === "ACTIVADA") return "activa";
      if (ev.tipo === "VOLVER") return "recuperacion";
      return paso;
    default:
      return paso; // estados finales: no hay salida
  }
}

/** Posición 1..4 para el indicador "Paso n de 4" (ley de Miller). */
export function numeroDePaso(paso: Paso): number {
  const i = PASOS.indexOf(paso as PasoFormulario);
  return i === -1 ? PASOS.length : i + 1;
}

export function esPasoValido(valor: string | undefined): valor is PasoFormulario {
  return PASOS.includes(valor as PasoFormulario);
}
