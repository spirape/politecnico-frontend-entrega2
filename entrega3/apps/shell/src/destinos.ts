// Única tabla que traduce destinos del contrato a rutas del shell.
// Si mañana /cuenta pasa a llamarse /mi-cuenta, solo cambia aquí: ningún remote se entera.
import type { Destino } from "@portal/contratos";

export const RUTA_DE: Record<Destino, string> = {
  inicio: "/",
  activacion: "/activar",
  cuenta: "/cuenta/ingresar",
  panel: "/cuenta/panel",
  inscripciones: "/inscripciones",
};
