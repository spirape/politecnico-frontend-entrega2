// BFF simulado · Mismas rutas y reglas que los route handlers de la Entrega 2 (/api/*),
// ahora interceptadas en el navegador por MSW. Los microfrontends no saben que es simulado:
// siguen haciendo fetch("/api/...") como lo harían contra el BFF real.
import { delay, http, HttpResponse } from "msw";
import { z } from "zod";
import { claveSchema, recuperacionSchema } from "@portal/contratos";
import { bd, enmascarar, PIN_DEMO, type Integrante } from "./datos";

const MAX_INTENTOS = 5;
const documentoSchema = z.object({ documento: z.string().trim().regex(/^\d{6,12}$/, "Documento inválido.") });
const pinSchema = z.object({ pin: z.string().regex(/^\d{6}$/, "El PIN tiene 6 dígitos.") });

const error = (estado: number, codigo: string, mensaje: string, extra: object = {}) =>
  HttpResponse.json({ codigo, mensaje, ...extra }, { status: estado });

const cuerpo = async (req: Request) => req.json().catch(() => ({}));

function aCuenta(i: Integrante) {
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

const enSesion = () => (bd.sesion ? bd.integrantes.get(bd.sesion) : undefined);

function iniciarSesion(documento: string) {
  bd.sesion = documento;
  bd.tramite = null;
}

export const handlers = [
  // ---- Sesión (shell y autogestión)
  http.get("*/api/sesion", () => {
    const i = enSesion();
    return HttpResponse.json({ autenticado: Boolean(i), nombre: i?.nombre.split(" ")[0] ?? null });
  }),
  http.post("*/api/sesion", async () => {
    await delay(300);
    iniciarSesion("1098765432"); // ingreso simulado "Continuar con Google" (en producción: OIDC en el BFF)
    return HttpResponse.json({ ok: true });
  }),
  http.delete("*/api/sesion", () => {
    bd.sesion = null;
    return HttpResponse.json({ ok: true });
  }),

  // ---- Dominio activación
  http.post("*/api/activacion/identificar", async ({ request }) => {
    await delay(300);
    const parsed = documentoSchema.safeParse(await cuerpo(request));
    if (!parsed.success) return error(400, "DATOS_INVALIDOS", parsed.error.issues[0].message);
    const i = bd.integrantes.get(parsed.data.documento);
    if (!i) return error(404, "NO_ENCONTRADO", "No encontramos ese documento. Comunícate con la secretaría de tu sede.");
    if (i.estado === "activa") return error(409, "YA_ACTIVA", "Esta cuenta ya está activa. Ingresa al panel con Google.");
    bd.tramite = { documento: i.documento, pinVerificado: false, recuperacionGuardada: false, intentosFallidos: 0 };
    return HttpResponse.json({ nombre: i.nombre.split(" ")[0], correoEnmascarado: enmascarar(i.correoPersonal), minutosVigencia: 10 });
  }),
  http.post("*/api/activacion/pin", async ({ request }) => {
    await delay(300);
    const t = bd.tramite;
    if (!t) return error(401, "SIN_TRAMITE", "Tu trámite venció. Empieza de nuevo.");
    if (t.intentosFallidos >= MAX_INTENTOS) return error(423, "BLOQUEADO", "Superaste los intentos permitidos.");
    const parsed = pinSchema.safeParse(await cuerpo(request));
    if (!parsed.success) return error(400, "DATOS_INVALIDOS", parsed.error.issues[0].message);
    if (parsed.data.pin !== PIN_DEMO) {
      t.intentosFallidos += 1;
      const restantes = MAX_INTENTOS - t.intentosFallidos;
      if (restantes <= 0) return error(423, "BLOQUEADO", "Superaste los intentos permitidos.");
      return error(400, "PIN_INCORRECTO", `PIN incorrecto. Te quedan ${restantes} intentos.`, { restantes });
    }
    t.pinVerificado = true;
    return HttpResponse.json({ ok: true });
  }),
  http.post("*/api/activacion/reenviar", () => {
    const t = bd.tramite;
    if (!t) return error(401, "SIN_TRAMITE", "Tu trámite venció. Empieza de nuevo.");
    return HttpResponse.json({ correoEnmascarado: enmascarar(bd.integrantes.get(t.documento)!.correoPersonal) });
  }),
  http.post("*/api/activacion/recuperacion", async ({ request }) => {
    await delay(300);
    const t = bd.tramite;
    if (!t?.pinVerificado) return error(403, "PASO_NO_PERMITIDO", "Primero verifica tu PIN.");
    const parsed = recuperacionSchema.safeParse(await cuerpo(request));
    if (!parsed.success) return error(400, "DATOS_INVALIDOS", parsed.error.issues[0].message);
    bd.integrantes.get(t.documento)!.recuperacion = parsed.data;
    t.recuperacionGuardada = true;
    return HttpResponse.json({ ok: true });
  }),
  http.post("*/api/activacion/clave", async ({ request }) => {
    await delay(300);
    const t = bd.tramite;
    if (!t?.recuperacionGuardada) return error(403, "PASO_NO_PERMITIDO", "Primero registra tus datos de recuperación.");
    const parsed = claveSchema.safeParse(await cuerpo(request));
    if (!parsed.success) return error(400, "DATOS_INVALIDOS", parsed.error.issues[0].message);
    const i = bd.integrantes.get(t.documento)!;
    i.clave = parsed.data.clave; // el backend real la enviaría a Google Workspace, nunca la guardaría
    i.estado = "activa";
    i.ultimoCambioClave = new Date().toISOString();
    iniciarSesion(i.documento);
    return HttpResponse.json({ correoCorporativo: i.correoCorporativo });
  }),

  // ---- Dominio autogestión
  http.get("*/api/cuenta", () => {
    const i = enSesion();
    return i ? HttpResponse.json(aCuenta(i)) : error(401, "SIN_SESION", "Inicia sesión para ver tu cuenta.");
  }),
  http.put("*/api/cuenta/recuperacion", async ({ request }) => {
    await delay(300);
    const i = enSesion();
    if (!i) return error(401, "SIN_SESION", "Inicia sesión para continuar.");
    const parsed = recuperacionSchema.safeParse(await cuerpo(request));
    if (!parsed.success) return error(400, "DATOS_INVALIDOS", parsed.error.issues[0].message);
    i.recuperacion = parsed.data;
    return HttpResponse.json(aCuenta(i));
  }),
  http.post("*/api/cuenta/clave", async ({ request }) => {
    await delay(300);
    const i = enSesion();
    if (!i) return error(401, "SIN_SESION", "Inicia sesión para continuar.");
    const parsed = claveSchema.safeParse(await cuerpo(request));
    if (!parsed.success) return error(400, "DATOS_INVALIDOS", parsed.error.issues[0].message);
    i.clave = parsed.data.clave;
    i.ultimoCambioClave = new Date().toISOString();
    return HttpResponse.json({ ok: true });
  }),

  // ---- Dominio inscripciones (nuevo en la Entrega 3)
  http.get("*/api/cursos", async () => {
    await delay(250);
    const mias = bd.sesion ? bd.inscripciones.get(bd.sesion) ?? new Set<string>() : new Set<string>();
    return HttpResponse.json(bd.cursos.map((c) => ({ ...c, inscrito: mias.has(c.id) })));
  }),
  http.post("*/api/inscripciones", async ({ request }) => {
    await delay(300);
    const i = enSesion();
    if (!i) return error(401, "SIN_SESION", "Ingresa con tu cuenta para inscribirte.");
    const parsed = z.object({ cursoId: z.string() }).safeParse(await cuerpo(request));
    if (!parsed.success) return error(400, "DATOS_INVALIDOS", "Curso inválido.");
    const curso = bd.cursos.find((c) => c.id === parsed.data.cursoId);
    if (!curso) return error(404, "NO_ENCONTRADO", "Ese curso ya no existe.");
    const mias = bd.inscripciones.get(i.documento) ?? new Set<string>();
    if (mias.has(curso.id)) return error(409, "YA_INSCRITO", "Ya estás inscrito en este curso.");
    if (curso.cupos <= 0) return error(409, "SIN_CUPOS", "Este curso no tiene cupos disponibles.");
    curso.cupos -= 1;
    mias.add(curso.id);
    bd.inscripciones.set(i.documento, mias);
    return HttpResponse.json({ cursoId: curso.id, curso: curso.nombre, cuposRestantes: curso.cupos });
  }),
];
