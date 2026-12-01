import { NextResponse } from "next/server";
import { claveSchema } from "@/features/activacion/model/schemas";
import { integranteEnSesion, respuestaError } from "@/server/sesion";

export async function POST(req: Request) {
  const i = await integranteEnSesion();
  if (!i) return respuestaError(401, "SIN_SESION", "Inicia sesión para continuar.");
  const parsed = claveSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return respuestaError(400, "DATOS_INVALIDOS", parsed.error.issues[0].message);
  i.clave = parsed.data.clave;
  i.ultimoCambioClave = new Date().toISOString();
  return NextResponse.json({ ok: true });
}
