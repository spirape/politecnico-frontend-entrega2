import { NextResponse } from "next/server";
import { pinSchema } from "@/features/activacion/model/schemas";
import { PIN_DEMO } from "@/server/datosDemo";
import { respuestaError, tramiteActual } from "@/server/sesion";

const MAX_INTENTOS = 5;

export async function POST(req: Request) {
  const tramite = await tramiteActual();
  if (!tramite) return respuestaError(401, "SIN_TRAMITE", "Tu trámite venció. Empieza de nuevo.");
  if (tramite.intentosFallidos >= MAX_INTENTOS)
    return respuestaError(423, "BLOQUEADO", "Superaste los intentos permitidos.");

  const parsed = pinSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return respuestaError(400, "DATOS_INVALIDOS", parsed.error.issues[0].message);

  if (parsed.data.pin !== PIN_DEMO) {
    tramite.intentosFallidos += 1;
    const restantes = MAX_INTENTOS - tramite.intentosFallidos;
    if (restantes <= 0) return respuestaError(423, "BLOQUEADO", "Superaste los intentos permitidos.");
    return respuestaError(400, "PIN_INCORRECTO", `PIN incorrecto. Te quedan ${restantes} intentos.`, { restantes });
  }
  tramite.pinVerificado = true;
  return NextResponse.json({ ok: true });
}
