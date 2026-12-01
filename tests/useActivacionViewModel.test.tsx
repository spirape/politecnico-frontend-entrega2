import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ErrorApi } from "@/shared/lib/http";
import type { ActivacionService } from "@/features/activacion/model/activacionService";
import { useActivacionViewModel } from "@/features/activacion/viewmodel/useActivacionViewModel";
import { crearWrapper } from "./utils";

const router = { push: vi.fn(), replace: vi.fn() };
vi.mock("next/navigation", () => ({ useRouter: () => router }));

function servicioFalso(parcial: Partial<ActivacionService> = {}): ActivacionService {
  return {
    identificar: vi.fn().mockResolvedValue({ nombre: "Andrea", correoEnmascarado: "an***@gmail.com", minutosVigencia: 10 }),
    verificarPin: vi.fn().mockResolvedValue({ ok: true }),
    reenviarPin: vi.fn().mockResolvedValue({ correoEnmascarado: "an***@gmail.com" }),
    guardarRecuperacion: vi.fn().mockResolvedValue({ ok: true }),
    crearClave: vi.fn().mockResolvedValue({ correoCorporativo: "andrea@polinatacion.test.co" }),
    ...parcial,
  };
}

describe("ViewModel · useActivacionViewModel", () => {
  beforeEach(() => { router.push.mockClear(); router.replace.mockClear(); });

  it("no llama al servicio si el documento no pasa la validación Zod", () => {
    const servicio = servicioFalso();
    const { result } = renderHook(() => useActivacionViewModel("identificacion", servicio), { wrapper: crearWrapper() });
    act(() => result.current.cambiar("documento", "12a3"));
    expect(result.current.valores.documento).toBe("123"); // limpia lo que no es número
    act(() => result.current.enviarDocumento());
    expect(result.current.errores.documento).toMatch(/al menos 6/);
    expect(servicio.identificar).not.toHaveBeenCalled();
  });

  it("con un documento válido pasa al paso 2 y actualiza la URL", async () => {
    const servicio = servicioFalso();
    const { result } = renderHook(() => useActivacionViewModel("identificacion", servicio), { wrapper: crearWrapper() });
    act(() => result.current.cambiar("documento", "1020304050"));
    act(() => result.current.enviarDocumento());
    await waitFor(() => expect(result.current.paso).toBe("pin"));
    expect(result.current.numeroPaso).toBe(2);
    expect(result.current.contexto?.correoEnmascarado).toBe("an***@gmail.com");
    expect(router.push).toHaveBeenCalledWith("/activar/pin");
  });

  it("muestra los intentos restantes cuando el PIN es incorrecto y limpia el campo", async () => {
    const servicio = servicioFalso({
      verificarPin: vi.fn().mockRejectedValue(new ErrorApi("PIN_INCORRECTO", "PIN incorrecto. Te quedan 4 intentos.", 400)),
    });
    const { result } = renderHook(() => useActivacionViewModel("identificacion", servicio), { wrapper: crearWrapper() });
    act(() => result.current.cambiar("documento", "1020304050"));
    act(() => result.current.enviarDocumento());
    await waitFor(() => expect(result.current.paso).toBe("pin"));
    act(() => result.current.cambiar("pin", "111111"));
    act(() => result.current.verificarPin());
    await waitFor(() => expect(result.current.errores.pin).toMatch(/4 intentos/));
    expect(result.current.valores.pin).toBe("");
    expect(result.current.paso).toBe("pin");
  });

  it("pasa a 'bloqueado' cuando el BFF responde BLOQUEADO", async () => {
    const servicio = servicioFalso({
      verificarPin: vi.fn().mockRejectedValue(new ErrorApi("BLOQUEADO", "Bloqueado", 423)),
    });
    const { result } = renderHook(() => useActivacionViewModel("identificacion", servicio), { wrapper: crearWrapper() });
    act(() => result.current.cambiar("documento", "1020304050"));
    act(() => result.current.enviarDocumento());
    await waitFor(() => expect(result.current.paso).toBe("pin"));
    act(() => result.current.cambiar("pin", "000000"));
    act(() => result.current.verificarPin());
    await waitFor(() => expect(result.current.paso).toBe("bloqueado"));
    expect(router.push).toHaveBeenLastCalledWith("/activar/bloqueado");
  });

  it("corrige la URL si alguien intenta saltar al paso 4", () => {
    renderHook(() => useActivacionViewModel("clave", servicioFalso()), { wrapper: crearWrapper() });
    expect(router.replace).toHaveBeenCalledWith("/activar/identificacion");
  });

  it("evalúa en vivo las reglas de la contraseña", () => {
    const { result } = renderHook(() => useActivacionViewModel("identificacion", servicioFalso()), { wrapper: crearWrapper() });
    act(() => result.current.cambiar("clave", "Natacion2026x"));
    expect(result.current.reglasClave.every((r) => r.cumple)).toBe(true);
  });
});
