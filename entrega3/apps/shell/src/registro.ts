// Registro de microfrontends del shell: qué remote atiende cada dominio, cómo se carga
// y métricas mínimas de observabilidad (estado y tiempo de carga por remote).
import type { ComponentType } from "react";

export type NombreRemoto = "activacion" | "autogestion" | "inscripciones";

export interface Remoto {
  nombre: NombreRemoto;
  modulo: string; // nombre federado
  titulo: string;
  ruta: string; // punto de montaje en el shell
  equipo: string; // propietario hipotético (gobernanza)
  cargar: () => Promise<{ default: ComponentType }>;
}

export const REMOTOS: Record<NombreRemoto, Remoto> = {
  activacion: {
    nombre: "activacion", modulo: "mfe_activacion", titulo: "Activación de cuentas", ruta: "/activar",
    equipo: "Equipo Onboarding", cargar: () => import("mfe_activacion/App"),
  },
  autogestion: {
    nombre: "autogestion", modulo: "mfe_autogestion", titulo: "Autogestión de la cuenta", ruta: "/cuenta",
    equipo: "Equipo Cuenta", cargar: () => import("mfe_autogestion/App"),
  },
  inscripciones: {
    nombre: "inscripciones", modulo: "mfe_inscripciones", titulo: "Inscripciones", ruta: "/inscripciones",
    equipo: "Equipo Inscripciones y pagos", cargar: () => import("mfe_inscripciones/App"),
  },
};

// ---- Observabilidad mínima -----------------------------------------------------------
export interface Medicion {
  estado: "sin-cargar" | "cargando" | "ok" | "error";
  ms?: number;
  error?: string;
  simulado?: boolean;
}

const mediciones = new Map<NombreRemoto, Medicion>();
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());

export function medicion(n: NombreRemoto): Medicion {
  return mediciones.get(n) ?? { estado: "sin-cargar" };
}
export function suscribirMediciones(f: () => void): () => void {
  oyentes.add(f);
  return () => oyentes.delete(f);
}

// ---- Simulación de caída (solo para la demo del aislamiento ante fallos) ----------------
const CLAVE_FALLO = "portal:simular-caida";
const generaciones = new Map<NombreRemoto, number>();
/** Cambia cada vez que se simula o restablece una caída, para que el shell vuelva a cargar ese remote. */
export function generacion(n: NombreRemoto): number {
  return generaciones.get(n) ?? 0;
}
export function remotosCaidos(): NombreRemoto[] {
  return JSON.parse(sessionStorage.getItem(CLAVE_FALLO) ?? "[]");
}
export function simularCaida(n: NombreRemoto, caido: boolean): void {
  const set = new Set(remotosCaidos());
  if (caido) set.add(n); else set.delete(n);
  sessionStorage.setItem(CLAVE_FALLO, JSON.stringify([...set]));
  mediciones.delete(n);
  generaciones.set(n, generacion(n) + 1);
  avisar();
}

/** Carga un remote midiendo el tiempo y registrando el resultado (o el fallo). */
export async function cargarRemoto(n: NombreRemoto): Promise<{ default: ComponentType }> {
  const t0 = performance.now();
  mediciones.set(n, { estado: "cargando" });
  avisar();
  try {
    if (remotosCaidos().includes(n)) {
      throw new Error(`Caída simulada de ${REMOTOS[n].modulo} (modo demostración)`);
    }
    const m = await REMOTOS[n].cargar();
    mediciones.set(n, { estado: "ok", ms: Math.round(performance.now() - t0) });
    console.info(`[shell] ${REMOTOS[n].modulo} cargado en ${Math.round(performance.now() - t0)} ms`);
    return m;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    mediciones.set(n, { estado: "error", ms: Math.round(performance.now() - t0), error: msg, simulado: remotosCaidos().includes(n) });
    console.error(`[shell] falló la carga de ${REMOTOS[n].modulo}:`, msg);
    throw e;
  } finally {
    avisar();
  }
}
