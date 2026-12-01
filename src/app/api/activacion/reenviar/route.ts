import { NextResponse } from "next/server";
import { enmascarar, integrantes } from "@/server/datosDemo";
import { respuestaError, tramiteActual } from "@/server/sesion";

export async function POST() {
  const tramite = await tramiteActual();
  if (!tramite) return respuestaError(401, "SIN_TRAMITE", "Tu trámite venció. Empieza de nuevo.");
  const integrante = integrantes.get(tramite.documento)!;
  return NextResponse.json({ correoEnmascarado: enmascarar(integrante.correoPersonal) });
}
