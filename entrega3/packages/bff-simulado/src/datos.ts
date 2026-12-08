// BFF simulado · Datos ficticios en memoria (los mismos de la Entrega 2).
// Viven en la memoria de la pestaña: recargar la página vuelve al estado inicial.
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

export interface Tramite {
  documento: string;
  pinVerificado: boolean;
  recuperacionGuardada: boolean;
  intentosFallidos: number;
}

export interface Curso {
  id: string;
  nombre: string;
  sede: string;
  nivel: "Iniciación" | "Intermedio" | "Avanzado";
  horario: string;
  cupos: number;
}

export const PIN_DEMO = "482915"; // en producción se genera y se envía por correo

function semillaIntegrantes(): Map<string, Integrante> {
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

function semillaCursos(): Curso[] {
  return [
    { id: "c1", nombre: "Natación para adultos", sede: "Sede Norte", nivel: "Iniciación", horario: "Lun y mié · 6:00 a. m.", cupos: 4 },
    { id: "c2", nombre: "Técnica de crol", sede: "Sede Centro", nivel: "Intermedio", horario: "Mar y jue · 7:00 p. m.", cupos: 2 },
    { id: "c3", nombre: "Escuela de competencia", sede: "Sede Sur", nivel: "Avanzado", horario: "Lun a vie · 5:00 a. m.", cupos: 0 },
    { id: "c4", nombre: "Matronatación (bebés)", sede: "Sede Norte", nivel: "Iniciación", horario: "Sáb · 9:00 a. m.", cupos: 6 },
    { id: "c5", nombre: "Salvamento acuático", sede: "Sede Centro", nivel: "Avanzado", horario: "Sáb · 2:00 p. m.", cupos: 3 },
  ];
}

export const bd = {
  integrantes: semillaIntegrantes(),
  cursos: semillaCursos(),
  inscripciones: new Map<string, Set<string>>(), // documento -> ids de curso
  tramite: null as Tramite | null, // equivale a la cookie "tramite" del BFF real
  sesion: null as string | null, // documento en sesión; equivale a la cookie HttpOnly "sesion"
};

export function reiniciarDatos(): void {
  bd.integrantes = semillaIntegrantes();
  bd.cursos = semillaCursos();
  bd.inscripciones = new Map();
  bd.tramite = null;
  bd.sesion = null;
}

export function enmascarar(correo: string): string {
  const [usuario, dominio] = correo.split("@");
  return `${usuario.slice(0, 2)}***@${dominio}`;
}
