import { NextResponse } from "next/server";
import { cerrarSesion, iniciarSesion, integranteEnSesion } from "@/server/sesion";

/** GET: ¿hay sesión? El cliente solo recibe un sí/no y el nombre, nunca el token. */
export async function GET() {
  const i = await integranteEnSesion();
  return NextResponse.json({ autenticado: Boolean(i), nombre: i?.nombre.split(" ")[0] ?? null });
}

/** POST: ingreso simulado "Continuar con Google" (en producción: OIDC resuelto en el BFF). */
export async function POST() {
  await iniciarSesion("1098765432");
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  await cerrarSesion();
  return NextResponse.json({ ok: true });
}
