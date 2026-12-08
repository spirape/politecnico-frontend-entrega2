// CONTRATO v1 · Esquemas del BFF compartidos por más de un dominio.
// En la Entrega 2, autogestión importaba estos esquemas desde la carpeta de activación
// (dependencia cruzada entre dominios). En la Entrega 3 se mueven a un contrato común.
import { z } from "zod";

export const recuperacionSchema = z.object({
  correo: z.email("Escribe un correo válido, por ejemplo nombre@correo.com."),
  celular: z
    .string()
    .trim()
    .regex(/^3\d{9}$/, "El celular tiene 10 dígitos y empieza por 3."),
});

export const claveSchema = z
  .object({
    clave: z
      .string()
      .min(12, "Usa al menos 12 caracteres.")
      .regex(/[A-Z]/, "Incluye al menos una mayúscula.")
      .regex(/[0-9]/, "Incluye al menos un número."),
    confirmacion: z.string(),
  })
  .refine((v) => v.clave === v.confirmacion, {
    path: ["confirmacion"],
    message: "Las contraseñas no coinciden.",
  });

export type RecuperacionInput = z.infer<typeof recuperacionSchema>;
export type ClaveInput = z.infer<typeof claveSchema>;

/** Convierte el resultado de Zod en { campo: "mensaje" } para pintarlo junto a cada campo. */
export function erroresPorCampo(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const campo = String(issue.path[0] ?? "general");
    if (!out[campo]) out[campo] = issue.message;
  }
  return out;
}

/** Respuesta de GET /api/sesion: el navegador solo sabe si hay sesión y el nombre visible. */
export interface EstadoSesion {
  autenticado: boolean;
  nombre: string | null;
}
