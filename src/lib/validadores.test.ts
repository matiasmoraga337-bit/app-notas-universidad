import { describe, expect, it } from "vitest";
import {
  esEstadoValido,
  esExtensionPermitida,
  esNombreSeguro,
  esTamanoValido,
  esTipoPruebaValido,
  extensionDe,
  parseFecha,
  parseNota,
  parsePeso,
} from "./validadores";

describe("parseNota", () => {
  it("acepta notas dentro del rango 1 a 7", () => {
    expect(parseNota("4")).toBe(4);
    expect(parseNota("6,5")).toBe(6.5);
    expect(parseNota("1")).toBe(1);
    expect(parseNota("7")).toBe(7);
    expect(parseNota("3.95")).toBeCloseTo(3.95, 10);
  });

  it("devuelve null para valor vacío (sin nota)", () => {
    expect(parseNota("")).toBeNull();
    expect(parseNota(null)).toBeNull();
  });

  it("rechaza valores fuera de rango o no numéricos", () => {
    expect(parseNota("0")).toBeUndefined();
    expect(parseNota("7.1")).toBeUndefined();
    expect(parseNota("abc")).toBeUndefined();
  });
});

describe("parsePeso", () => {
  it("acepta pesos entre 0 y 100", () => {
    expect(parsePeso("25")).toBe(25);
    expect(parsePeso("100")).toBe(100);
    expect(parsePeso("12,5")).toBe(12.5);
  });

  it("devuelve null para valor vacío", () => {
    expect(parsePeso("")).toBeNull();
  });

  it("rechaza pesos fuera de rango", () => {
    expect(parsePeso("-1")).toBeUndefined();
    expect(parsePeso("101")).toBeUndefined();
  });
});

describe("extensionDe", () => {
  it("extrae la extensión en minúsculas", () => {
    expect(extensionDe("Apuntes.Clase3.PDF")).toBe("pdf");
    expect(extensionDe("informe.docx")).toBe("docx");
  });

  it("devuelve cadena vacía sin extensión válida", () => {
    expect(extensionDe("sinextension")).toBe("");
    expect(extensionDe(".oculto")).toBe("");
    expect(extensionDe("archivo.")).toBe("");
  });
});

describe("esExtensionPermitida", () => {
  it("acepta formatos de estudio y rechaza ejecutables", () => {
    expect(esExtensionPermitida("pdf")).toBe(true);
    expect(esExtensionPermitida("docx")).toBe(true);
    expect(esExtensionPermitida("exe")).toBe(false);
    expect(esExtensionPermitida("")).toBe(false);
  });
});

describe("esNombreSeguro", () => {
  it("acepta nombres normales de archivo", () => {
    expect(esNombreSeguro("Informe final (2).pdf")).toBe(true);
    expect(esNombreSeguro("apuntes_clase-03.md")).toBe(true);
  });

  it("rechaza nombres con rutas o caracteres prohibidos", () => {
    expect(esNombreSeguro("../evil.pdf")).toBe(false);
    expect(esNombreSeguro("carpeta\\archivo.pdf")).toBe(false);
    expect(esNombreSeguro("")).toBe(false);
    expect(esNombreSeguro("..")).toBe(false);
  });
});

describe("parseFecha", () => {
  it("acepta fechas ISO yyyy-mm-dd", () => {
    const fecha = parseFecha("2026-12-24");
    expect(fecha).not.toBeNull();
    expect(fecha?.getFullYear()).toBe(2026);
    expect(fecha?.getMonth()).toBe(11);
    expect(fecha?.getDate()).toBe(24);
  });

  it("rechaza formatos incorrectos o fechas inválidas", () => {
    expect(parseFecha("24-12-2026")).toBeNull();
    expect(parseFecha("2026-13-99")).toBeNull();
    expect(parseFecha(null)).toBeNull();
  });
});

describe("validadores de dominio", () => {
  it("valida estados de asignatura", () => {
    expect(esEstadoValido("APROBADA")).toBe(true);
    expect(esEstadoValido("APROBADO")).toBe(false);
  });

  it("valida tipos de prueba", () => {
    expect(esTipoPruebaValido("CONTROL")).toBe(true);
    expect(esTipoPruebaValido("control")).toBe(false);
  });

  it("valida tamaño de archivo", () => {
    expect(esTamanoValido(1024)).toBe(true);
    expect(esTamanoValido(0)).toBe(false);
    expect(esTamanoValido(201 * 1024 * 1024)).toBe(false);
  });
});
