import { NextResponse } from "next/server";
import { documentoSchema } from "@/features/activacion/model/schemas";
import { enmascarar, integrantes } from "@/server/datosDemo";
import { iniciarTramite, respuestaError } from "@/server/sesion";

export async function POST(req: Request) {
  const parsed = documentoSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return respuestaError(400, "DATOS_INVALIDOS", parsed.error.issues[0].message);

  const integrante = integrantes.get(parsed.data.documento);
  if (!integrante)
    return respuestaError(404, "NO_ENCONTRADO", "No encontramos ese documento. Comunícate con la secretaría de tu sede.");
  if (integrante.estado === "activa")
    return respuestaError(409, "YA_ACTIVA", "Esta cuenta ya está activa. Ingresa al panel con Google.");

  await iniciarTramite(integrante.documento);
  // Aquí el backend real enviaría el PIN al correo personal.
  return NextResponse.json({
    nombre: integrante.nombre.split(" ")[0],
    correoEnmascarado: enmascarar(integrante.correoPersonal),
    minutosVigencia: 10,
  });
}
