// MODELO · Reglas del dominio "activación" (una sola fuente de verdad).
// Los mismos esquemas los usa el ViewModel (validación en el navegador)
// y el BFF (validación en el servidor): el cliente nunca es la última defensa.
import { z } from "zod";

export const documentoSchema = z.object({
  documento: z
    .string()
    .trim()
    .regex(/^\d+$/, "Escribe solo números, sin puntos ni espacios.")
    .min(6, "El documento debe tener al menos 6 dígitos.")
    .max(12, "El documento tiene máximo 12 dígitos."),
});

export const pinSchema = z.object({
  pin: z.string().regex(/^\d{6}$/, "El PIN tiene 6 dígitos."),
});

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

export type DocumentoInput = z.infer<typeof documentoSchema>;
export type PinInput = z.infer<typeof pinSchema>;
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
