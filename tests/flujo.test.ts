import { describe, expect, it } from "vitest";
import { flujo, numeroDePaso } from "@/features/activacion/model/flujo";

describe("Modelo · máquina de estados del asistente", () => {
  it("avanza por los cuatro pasos hasta 'activa'", () => {
    let p = flujo("identificacion", { tipo: "DOC_VALIDO" });
    expect(p).toBe("pin");
    p = flujo(p, { tipo: "PIN_OK" });
    expect(p).toBe("recuperacion");
    p = flujo(p, { tipo: "GUARDADO" });
    expect(p).toBe("clave");
    expect(flujo(p, { tipo: "ACTIVADA" })).toBe("activa");
  });

  it("no permite saltarse el PIN", () => {
    expect(flujo("identificacion", { tipo: "GUARDADO" })).toBe("identificacion");
    expect(flujo("pin", { tipo: "ACTIVADA" })).toBe("pin");
  });

  it("bloquea tras el evento BLOQUEO y no tiene salida", () => {
    const p = flujo("pin", { tipo: "BLOQUEO" });
    expect(p).toBe("bloqueado");
    expect(flujo(p, { tipo: "VOLVER" })).toBe("bloqueado");
  });

  it("calcula el número de paso para el indicador", () => {
    expect(numeroDePaso("recuperacion")).toBe(3);
  });
});
