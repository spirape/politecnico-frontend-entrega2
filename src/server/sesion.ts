// BFF simulado · Cookies HttpOnly: el JavaScript del navegador nunca puede leerlas.
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { integrantes, sesiones, tramites, type Tramite } from "./datosDemo";

const OPCIONES = { httpOnly: true, sameSite: "strict" as const, path: "/", secure: process.env.NODE_ENV === "production" };

export function respuestaError(estado: number, codigo: string, mensaje: string, extra: object = {}) {
  return NextResponse.json({ codigo, mensaje, ...extra }, { status: estado });
}

export async function iniciarTramite(documento: string): Promise<void> {
  const id = randomUUID();
  tramites.set(id, { documento, pinVerificado: false, recuperacionGuardada: false, intentosFallidos: 0 });
  (await cookies()).set("tramite", id, { ...OPCIONES, maxAge: 60 * 30 });
}

export async function tramiteActual(): Promise<Tramite | undefined> {
  const id = (await cookies()).get("tramite")?.value;
  return id ? tramites.get(id) : undefined;
}

export async function iniciarSesion(documento: string): Promise<void> {
  const id = randomUUID();
  sesiones.set(id, documento);
  const jar = await cookies();
  jar.set("sesion", id, { ...OPCIONES, maxAge: 60 * 60 * 8 });
  jar.delete("tramite");
}

export async function integranteEnSesion() {
  const id = (await cookies()).get("sesion")?.value;
  const doc = id ? sesiones.get(id) : undefined;
  return doc ? integrantes.get(doc) : undefined;
}

export async function cerrarSesion(): Promise<void> {
  const jar = await cookies();
  const id = jar.get("sesion")?.value;
  if (id) sesiones.delete(id);
  jar.delete("sesion");
}
