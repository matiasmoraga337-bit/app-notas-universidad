import { describe, expect, it } from "vitest";
import { avanceMalla, esAprobado, promedio } from "./notas";

describe("promedio", () => {
  it("devuelve null cuando no hay pruebas", () => {
    expect(promedio([])).toBeNull();
  });

  it("devuelve null cuando ninguna prueba tiene nota", () => {
    expect(promedio([{ nota: null, peso: null }, { nota: null, peso: 60 }])).toBeNull();
  });

  it("calcula promedio simple cuando no hay pesos", () => {
    expect(promedio([{ nota: 4, peso: null }, { nota: 6, peso: null }])).toBe(5);
  });

  it("calcula promedio ponderado cuando todas las pruebas con nota tienen peso", () => {
    const resultado = promedio([
      { nota: 5, peso: 60 },
      { nota: 3, peso: 40 },
    ]);
    expect(resultado).toBeCloseTo(4.2, 10);
  });

  it("ignora las pruebas sin nota al ponderar", () => {
    const resultado = promedio([
      { nota: 6, peso: 50 },
      { nota: 2, peso: 50 },
      { nota: null, peso: 30 },
    ]);
    expect(resultado).toBe(4);
  });

  it("usa promedio simple cuando solo algunas pruebas tienen peso", () => {
    const resultado = promedio([
      { nota: 6, peso: 50 },
      { nota: 2, peso: null },
    ]);
    expect(resultado).toBe(4);
  });

  it("cae a promedio simple si la suma de pesos es cero", () => {
    const resultado = promedio([
      { nota: 6, peso: 0 },
      { nota: 4, peso: 0 },
    ]);
    expect(resultado).toBe(5);
  });
});

describe("esAprobado", () => {
  it("aprueba con nota exactamente 4", () => {
    expect(esAprobado(4)).toBe(true);
  });

  it("reprueba bajo 4", () => {
    expect(esAprobado(3.9)).toBe(false);
  });
});

describe("avanceMalla", () => {
  it("calcula el porcentaje redondeado", () => {
    expect(avanceMalla(63, 31)).toBe(49);
  });

  it("devuelve 0 sin asignaturas", () => {
    expect(avanceMalla(0, 0)).toBe(0);
  });
});
