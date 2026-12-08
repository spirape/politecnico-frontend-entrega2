// MODELO · Reglas del dominio "activación" (una sola fuente de verdad).
// Los mismos esquemas los usa el ViewModel (validación en el navegador)
// y el BFF (validación en el servidor): el cliente nunca es la última defensa.
import { z } from "zod";
// Los esquemas que también usa autogestión (recuperación y clave) viven en el contrato común.
export { claveSchema, recuperacionSchema, erroresPorCampo, type ClaveInput, type RecuperacionInput } from "@portal/contratos";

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

export type DocumentoInput = z.infer<typeof documentoSchema>;
export type PinInput = z.infer<typeof pinSchema>;

