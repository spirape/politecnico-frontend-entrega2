import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ErrorApi } from "@portal/ui";
import type { CursosService } from "../src/model/cursosService";
import { useInscripcionesViewModel } from "../src/viewmodel/useInscripcionesViewModel";
import { crearWrapper } from "./utils";

const cursos = [
  { id: "c1", nombre: "Natación para adultos", sede: "Sede Norte", nivel: "Iniciación" as const, horario: "", cupos: 2, inscrito: false },
];

function servicioFalso(parcial: Partial<CursosService> = {}): CursosService {
  return {
    listar: vi.fn().mockResolvedValue(cursos),
    inscribir: vi.fn().mockResolvedValue({ cursoId: "c1", curso: "Natación para adultos", cuposRestantes: 1 }),
    ...parcial,
  };
}

describe("ViewModel · useInscripcionesViewModel (contratos de eventos)", () => {
  const eventos: string[] = [];
  const registrar = (e: Event) => eventos.push(`${e.type}:${JSON.stringify((e as CustomEvent).detail)}`);
  afterEach(() => {
    eventos.length = 0;
    window.removeEventListener("portal:inscripcion-creada", registrar);
    window.removeEventListener("portal:navegar", registrar);
  });

  it("al inscribirse emite portal:inscripcion-creada", async () => {
    window.addEventListener("portal:inscripcion-creada", registrar);
    const { result } = renderHook(() => useInscripcionesViewModel(servicioFalso()), { wrapper: crearWrapper() });
    await waitFor(() => expect(result.current.cursos).toHaveLength(1));
    act(() => result.current.inscribir("c1"));
    await waitFor(() => expect(result.current.aviso?.tipo).toBe("exito"));
    expect(eventos[0]).toContain("portal:inscripcion-creada");
    expect(eventos[0]).toContain('"cursoId":"c1"');
  });

  it("sin sesión (401) no conoce la URL de ingreso: pide al shell navegar a 'cuenta'", async () => {
    window.addEventListener("portal:navegar", registrar);
    const servicio = servicioFalso({ inscribir: vi.fn().mockRejectedValue(new ErrorApi("SIN_SESION", "Ingresa", 401)) });
    const { result } = renderHook(() => useInscripcionesViewModel(servicio), { wrapper: crearWrapper() });
    await waitFor(() => expect(result.current.cursos).toHaveLength(1));
    act(() => result.current.inscribir("c1"));
    await waitFor(() => expect(eventos).toHaveLength(1));
    expect(eventos[0]).toContain('"destino":"cuenta"');
  });
});
