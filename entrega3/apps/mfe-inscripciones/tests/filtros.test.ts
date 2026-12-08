import { describe, expect, it } from "vitest";
import { accionDe, filtrarPorSede } from "../src/model/filtros";
import type { Curso } from "../src/model/cursosService";

const base: Curso = { id: "x", nombre: "Curso", sede: "Sede Norte", nivel: "Iniciación", horario: "", cupos: 3, inscrito: false };

describe("Modelo · filtros del catálogo", () => {
  it("filtra por sede y 'Todas' no filtra", () => {
    const lista = [base, { ...base, id: "y", sede: "Sede Sur" }];
    expect(filtrarPorSede(lista, "Sede Sur").map((c) => c.id)).toEqual(["y"]);
    expect(filtrarPorSede(lista, "Todas")).toHaveLength(2);
  });
  it("una sola acción por tarjeta según el estado", () => {
    expect(accionDe(base)).toBe("inscribirse");
    expect(accionDe({ ...base, cupos: 0 })).toBe("sin-cupos");
    expect(accionDe({ ...base, inscrito: true })).toBe("inscrito");
  });
});
