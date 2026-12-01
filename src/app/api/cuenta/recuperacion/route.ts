import { NextResponse } from "next/server";
import { recuperacionSchema } from "@/features/activacion/model/schemas";
import { integranteEnSesion, respuestaError } from "@/server/sesion";
import { aCuenta } from "@/server/cuenta";

export async function PUT(req: Request) {
  const i = await integranteEnSesion();
  if (!i) return respuestaError(401, "SIN_SESION", "Inicia sesión para continuar.");
  const parsed = recuperacionSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return respuestaError(400, "DATOS_INVALIDOS", parsed.error.issues[0].message);
  i.recuperacion = parsed.data;
  return NextResponse.json(aCuenta(i));
}
