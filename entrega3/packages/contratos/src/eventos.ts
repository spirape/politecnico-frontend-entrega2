// CONTRATO v1 · Eventos del navegador entre microfrontends.
// Regla de gobernanza: un microfrontend NUNCA importa código de otro ni lee su estado.
// Se comunican solo con estos eventos (CustomEvent sobre window). Cambiar la forma de
// un evento exige subir la versión mayor de @portal/contratos.

/** Destinos de alto nivel. Los remotes no conocen las URL de los otros dominios: piden ir a un destino y el shell decide la ruta. */
export type Destino = "inicio" | "activacion" | "cuenta" | "panel" | "inscripciones";

export interface EventosPortal {
  /** La activación terminó: el usuario ya tiene sesión. Lo emite mfe-activacion. */
  "portal:cuenta-activada": { nombre?: string };
  /** Cambió la sesión (ingreso o salida). Lo emiten mfe-autogestion y mfe-activacion; lo escucha el shell. */
  "portal:sesion-cambiada": { autenticado: boolean };
  /** Un remote pide navegar a otro dominio. Lo resuelve el shell. */
  "portal:navegar": { destino: Destino; motivo?: string };
  /** Un remote informa que el usuario se inscribió a un curso (ejemplo de evento de negocio). */
  "portal:inscripcion-creada": { cursoId: string; curso: string };
}

export type NombreEvento = keyof EventosPortal;
export const VERSION_CONTRATO = "1.0.0";

export function emitir<N extends NombreEvento>(nombre: N, detalle: EventosPortal[N]): void {
  window.dispatchEvent(new CustomEvent(nombre, { detail: { ...detalle, version: VERSION_CONTRATO } }));
}

/** Suscribe un manejador y devuelve la función para desuscribirse (útil en useEffect). */
export function escuchar<N extends NombreEvento>(nombre: N, manejador: (detalle: EventosPortal[N]) => void): () => void {
  const fn = (e: Event) => manejador((e as CustomEvent<EventosPortal[N]>).detail);
  window.addEventListener(nombre, fn);
  return () => window.removeEventListener(nombre, fn);
}

/** Atajo para pedir navegación al shell. */
export function navegarA(destino: Destino, motivo?: string): void {
  emitir("portal:navegar", { destino, motivo });
}
