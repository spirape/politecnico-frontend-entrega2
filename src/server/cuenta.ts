import type { Integrante } from "./datosDemo";

/** Proyección que el BFF expone al navegador (nunca la clave ni el documento). */
export function aCuenta(i: Integrante) {
  return {
    nombre: i.nombre,
    correoCorporativo: i.correoCorporativo,
    estado: i.estado,
    sede: i.sede,
    rol: i.rol,
    recuperacion: i.recuperacion ?? { correo: "", celular: "" },
    ultimoCambioClave: i.ultimoCambioClave ?? "",
  };
}
