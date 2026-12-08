// MODELO · Reglas puras del catálogo (sin React): se prueban solas.
import type { Curso } from "./cursosService";

export const SEDES = ["Todas", "Sede Norte", "Sede Centro", "Sede Sur"] as const;
export type FiltroSede = (typeof SEDES)[number];

export function filtrarPorSede(cursos: Curso[], sede: FiltroSede): Curso[] {
  return sede === "Todas" ? cursos : cursos.filter((c) => c.sede === sede);
}

export type AccionCurso = "inscribirse" | "inscrito" | "sin-cupos";

/** Qué acción mostrar en cada tarjeta: una sola acción principal por curso (Hick). */
export function accionDe(c: Curso): AccionCurso {
  if (c.inscrito) return "inscrito";
  if (c.cupos <= 0) return "sin-cupos";
  return "inscribirse";
}
