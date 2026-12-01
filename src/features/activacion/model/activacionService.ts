// MODELO · Servicio del dominio "activación": habla con el BFF y devuelve datos tipados.
// No guarda estado ni sabe de pantallas.
import { llamarBff } from "@/shared/lib/http";
import type { ClaveInput, DocumentoInput, PinInput, RecuperacionInput } from "./schemas";

export interface RespuestaIdentificacion {
  nombre: string;
  correoEnmascarado: string;
  minutosVigencia: number;
}

export interface ActivacionService {
  identificar(d: DocumentoInput): Promise<RespuestaIdentificacion>;
  verificarPin(p: PinInput): Promise<{ ok: true }>;
  reenviarPin(): Promise<{ correoEnmascarado: string }>;
  guardarRecuperacion(r: RecuperacionInput): Promise<{ ok: true }>;
  crearClave(c: ClaveInput): Promise<{ correoCorporativo: string }>;
}

export const activacionService: ActivacionService = {
  identificar: (d) => llamarBff("/api/activacion/identificar", { method: "POST", body: d }),
  verificarPin: (p) => llamarBff("/api/activacion/pin", { method: "POST", body: p }),
  reenviarPin: () => llamarBff("/api/activacion/reenviar", { method: "POST" }),
  guardarRecuperacion: (r) => llamarBff("/api/activacion/recuperacion", { method: "POST", body: r }),
  crearClave: (c) => llamarBff("/api/activacion/clave", { method: "POST", body: c }),
};
