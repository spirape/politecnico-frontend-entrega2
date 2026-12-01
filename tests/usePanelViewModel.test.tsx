import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Cuenta, CuentaService } from "@/features/autogestion/model/cuentaService";
import { enmascararCelular, usePanelViewModel } from "@/features/autogestion/viewmodel/usePanelViewModel";
import { ErrorApi } from "@/shared/lib/http";
import { crearWrapper } from "./utils";

const router = { push: vi.fn(), replace: vi.fn() };
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const CUENTA: Cuenta = {
  nombre: "Carlos Gómez",
  correoCorporativo: "carlos.gomez@polinatacion.test.co",
  estado: "activa",
  sede: "Sede Centro",
  rol: "Salvavidas",
  recuperacion: { correo: "carlos.gomez@hotmail.com", celular: "3104567890" },
  ultimoCambioClave: "2026-08-14T10:30:00-05:00",
};

function servicioFalso(parcial: Partial<CuentaService> = {}): CuentaService {
  return {
    obtener: vi.fn().mockResolvedValue(CUENTA),
    actualizarRecuperacion: vi.fn(async (r) => ({ ...CUENTA, recuperacion: r })),
    restablecerClave: vi.fn().mockResolvedValue({ ok: true }),
    cerrarSesion: vi.fn().mockResolvedValue({ ok: true }),
    ...parcial,
  };
}

describe("ViewModel · usePanelViewModel", () => {
  it("expone la cuenta ya formateada para la Vista", async () => {
    const { result } = renderHook(() => usePanelViewModel(servicioFalso()), { wrapper: crearWrapper() });
    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(result.current.cuenta?.saludo).toBe("Hola, Carlos");
    expect(result.current.cuenta?.estadoTexto).toBe("Cuenta activa");
    expect(result.current.cuenta?.celularRecuperacion).toBe("310 *** 7890");
  });

  it("valida antes de guardar y, al guardar, actualiza la caché y cierra la edición", async () => {
    const servicio = servicioFalso();
    const { result } = renderHook(() => usePanelViewModel(servicio), { wrapper: crearWrapper() });
    await waitFor(() => expect(result.current.cuenta).toBeTruthy());
    act(() => result.current.editar("recuperacion"));
    expect(result.current.form.correo).toBe("carlos.gomez@hotmail.com"); // precargado
    act(() => result.current.cambiar("celular", "123"));
    act(() => result.current.guardarRecuperacion());
    expect(result.current.errores.celular).toMatch(/10 dígitos/);
    expect(servicio.actualizarRecuperacion).not.toHaveBeenCalled();

    act(() => result.current.cambiar("celular", "3001112233"));
    act(() => result.current.guardarRecuperacion());
    await waitFor(() => expect(result.current.edicion).toBe("ninguna"));
    expect(result.current.cuenta?.celularRecuperacion).toBe("300 *** 2233");
    expect(result.current.aviso).toMatch(/actualizados/);
  });

  it("redirige a /ingresar si no hay sesión (401)", async () => {
    const servicio = servicioFalso({ obtener: vi.fn().mockRejectedValue(new ErrorApi("SIN_SESION", "x", 401)) });
    renderHook(() => usePanelViewModel(servicio), { wrapper: crearWrapper() });
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/ingresar"));
  });

  it("enmascara el celular", () => {
    expect(enmascararCelular("3001234567")).toBe("300 *** 4567");
  });
});
