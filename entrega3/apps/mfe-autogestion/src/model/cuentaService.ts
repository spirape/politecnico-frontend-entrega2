// MODELO · Servicio del dominio "autogestión".
import { llamarBff } from "@portal/ui";
import type { ClaveInput, RecuperacionInput } from "@portal/contratos";

export interface Cuenta {
  nombre: string;
  correoCorporativo: string;
  estado: "activa" | "pendiente" | "bloqueada";
  sede: string;
  rol: string;
  recuperacion: { correo: string; celular: string };
  ultimoCambioClave: string; // ISO 8601
}

export interface CuentaService {
  obtener(): Promise<Cuenta>;
  actualizarRecuperacion(r: RecuperacionInput): Promise<Cuenta>;
  restablecerClave(c: ClaveInput): Promise<{ ok: true }>;
  cerrarSesion(): Promise<{ ok: true }>;
}

export const cuentaService: CuentaService = {
  obtener: () => llamarBff("/api/cuenta"),
  actualizarRecuperacion: (r) => llamarBff("/api/cuenta/recuperacion", { method: "PUT", body: r }),
  restablecerClave: (c) => llamarBff("/api/cuenta/clave", { method: "POST", body: c }),
  cerrarSesion: () => llamarBff("/api/sesion", { method: "DELETE" }),
};
