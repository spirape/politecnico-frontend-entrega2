import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { PasoPin } from "@/features/activacion/view/PasoPin";
import type { ActivacionViewModel } from "@/features/activacion/viewmodel/useActivacionViewModel";

// La Vista se prueba con un ViewModel falso: no necesita red, router ni React Query.
function vmFalso(parcial: Partial<ActivacionViewModel> = {}): ActivacionViewModel {
  return {
    paso: "pin", numeroPaso: 2, totalPasos: 4, titulo: "Verificación",
    valores: { documento: "", pin: "48", correo: "", celular: "", clave: "", confirmacion: "" },
    errores: {}, contexto: { nombre: "Andrea", correoEnmascarado: "an***@gmail.com", minutosVigencia: 10 },
    aviso: null, enviando: false, reenviando: false, reglasClave: [],
    cambiar: vi.fn(), enviarDocumento: vi.fn(), verificarPin: vi.fn(), reenviarPin: vi.fn(),
    guardarRecuperacion: vi.fn(), crearClave: vi.fn(), volver: vi.fn(),
    ...parcial,
  } as ActivacionViewModel;
}

describe("Vista · PasoPin", () => {
  it("pinta el estado del ViewModel y le reenvía las intenciones", () => {
    const vm = vmFalso({ errores: { pin: "PIN incorrecto. Te quedan 4 intentos." } });
    render(<PasoPin vm={vm} tituloRef={createRef()} />);
    expect(screen.getByText(/an\*\*\*@gmail.com/)).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("4 intentos");
    fireEvent.change(screen.getByLabelText("PIN de 6 dígitos"), { target: { value: "482" } });
    expect(vm.cambiar).toHaveBeenCalledWith("pin", "482");
    fireEvent.click(screen.getByRole("button", { name: "Verificar" }));
    expect(vm.verificarPin).toHaveBeenCalled();
  });

  it("revela la ayuda solo cuando se pide (revelación progresiva)", () => {
    render(<PasoPin vm={vmFalso()} tituloRef={createRef()} />);
    expect(screen.queryByText(/envíame otro PIN/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "¿No te llegó el PIN?" }));
    expect(screen.getByText(/envíame otro PIN/)).toBeInTheDocument();
  });
});
