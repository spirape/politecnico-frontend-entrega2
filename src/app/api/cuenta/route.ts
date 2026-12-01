import { NextResponse } from "next/server";
import { aCuenta } from "@/server/cuenta";
import { integranteEnSesion, respuestaError } from "@/server/sesion";

export async function GET() {
  const i = await integranteEnSesion();
  if (!i) return respuestaError(401, "SIN_SESION", "Inicia sesión para ver tu cuenta.");
  return NextResponse.json(aCuenta(i));
}
