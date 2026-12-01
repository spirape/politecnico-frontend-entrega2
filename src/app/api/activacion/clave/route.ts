import { NextResponse } from "next/server";
import { claveSchema } from "@/features/activacion/model/schemas";
import { integrantes } from "@/server/datosDemo";
import { iniciarSesion, respuestaError, tramiteActual } from "@/server/sesion";

export async function POST(req: Request) {
  const tramite = await tramiteActual();
  if (!tramite?.recuperacionGuardada)
    return respuestaError(403, "PASO_NO_PERMITIDO", "Primero registra tus datos de recuperación.");

  const parsed = claveSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return respuestaError(400, "DATOS_INVALIDOS", parsed.error.issues[0].message);

  const integrante = integrantes.get(tramite.documento)!;
  integrante.clave = parsed.data.clave; // el backend real la enviaría a Google Workspace, nunca la guardaría
  integrante.estado = "activa";
  integrante.ultimoCambioClave = new Date().toISOString();
  await iniciarSesion(integrante.documento);
  return NextResponse.json({ correoCorporativo: integrante.correoCorporativo });
}
