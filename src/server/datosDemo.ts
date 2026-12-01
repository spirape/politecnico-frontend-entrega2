// BFF simulado · "Backend" en memoria para el prototipo (no hay base de datos real).
// Los datos son ficticios. Se reinician al reiniciar el servidor.
export interface Integrante {
  documento: string;
  nombre: string;
  correoPersonal: string;
  correoCorporativo: string;
  sede: string;
  rol: string;
  estado: "pendiente" | "activa" | "bloqueada";
  recuperacion?: { correo: string; celular: string };
  clave?: string;
  ultimoCambioClave?: string;
}

export const PIN_DEMO = "482915"; // en producción se genera y se envía por correo

function semilla(): Map<string, Integrante> {
  const lista: Integrante[] = [
    {
      documento: "1020304050",
      nombre: "Andrea Rodríguez",
      correoPersonal: "andrea.rodriguez@gmail.com",
      correoCorporativo: "andrea.rodriguez@polinatacion.test.co",
      sede: "Sede Norte",
      rol: "Instructora",
      estado: "pendiente",
    },
    {
      documento: "1098765432",
      nombre: "Carlos Gómez",
      correoPersonal: "carlos.gomez@hotmail.com",
      correoCorporativo: "carlos.gomez@polinatacion.test.co",
      sede: "Sede Centro",
      rol: "Salvavidas",
      estado: "activa",
      recuperacion: { correo: "carlos.gomez@hotmail.com", celular: "3104567890" },
      clave: "ClaveDemo2026",
      ultimoCambioClave: "2026-08-14T10:30:00-05:00",
    },
  ];
  return new Map(lista.map((i) => [i.documento, i]));
}

export interface Tramite {
  documento: string;
  pinVerificado: boolean;
  recuperacionGuardada: boolean;
  intentosFallidos: number;
}

// globalThis evita que la recarga en caliente de `next dev` borre los datos.
const g = globalThis as unknown as {
  __integrantes?: Map<string, Integrante>;
  __tramites?: Map<string, Tramite>;
  __sesiones?: Map<string, string>;
};
export const integrantes = (g.__integrantes ??= semilla());
export const tramites = (g.__tramites ??= new Map());
export const sesiones = (g.__sesiones ??= new Map()); // id de sesión -> documento

export function enmascarar(correo: string): string {
  const [usuario, dominio] = correo.split("@");
  return `${usuario.slice(0, 2)}***@${dominio}`;
}
