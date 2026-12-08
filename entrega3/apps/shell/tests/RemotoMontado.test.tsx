import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Los módulos federados no existen en pruebas: vitest.config.ts los reemplaza por componentes falsos.

import { RemotoMontado } from "../src/RemotoMontado";
import { medicion, simularCaida } from "../src/registro";
import { RUTA_DE } from "../src/destinos";

describe("Shell · montaje de microfrontends", () => {
  beforeEach(() => sessionStorage.clear());

  it("monta el remote y registra la medición de carga", async () => {
    render(<RemotoMontado nombre="activacion" />);
    expect(await screen.findByText("remote activación")).toBeInTheDocument();
    expect(medicion("activacion").estado).toBe("ok");
  });

  it("si un remote cae, muestra el respaldo solo en esa zona", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    simularCaida("inscripciones", true);
    render(<><RemotoMontado nombre="inscripciones" /><RemotoMontado nombre="autogestion" /></>);
    expect(await screen.findByText(/no está disponible en este momento/)).toBeInTheDocument();
    expect(await screen.findByText("remote autogestión")).toBeInTheDocument();
    expect(medicion("inscripciones").estado).toBe("error");
  });

  it("traduce los destinos del contrato a rutas del shell", () => {
    expect(RUTA_DE.cuenta).toBe("/cuenta/ingresar");
    expect(RUTA_DE.activacion).toBe("/activar");
  });
});
