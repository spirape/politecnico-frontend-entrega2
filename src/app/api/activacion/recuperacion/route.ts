import { NextResponse } from "next/server";
import { recuperacionSchema } from "@/features/activacion/model/schemas";
import { integrantes } from "@/server/datosDemo";
import { respuestaError, tramiteActual } from "@/server/sesion";

export async function POST(req: Request) {
  const tramite = await tramiteActual();
  // El servidor repite la regla de la máquina de estados: sin PIN no hay paso 3.
  if (!tramite?.pinVerificado) return respuestaError(403, "PASO_NO_PERMITIDO", "Primero verifica tu PIN.");

  const parsed = recuperacionSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return respuestaError(400, "DATOS_INVALIDOS", parsed.error.issues[0].message);

  integrantes.get(tramite.documento)!.recuperacion = parsed.data;
  tramite.recuperacionGuardada = true;
  return NextResponse.json({ ok: true });
}
