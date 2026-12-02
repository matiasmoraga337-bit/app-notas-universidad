import {
  ESTADOS,
  EXTENSIONES_PERMITIDAS,
  NOTA_MAXIMA,
  NOTA_MINIMA,
  TAMANO_MAXIMO_BYTES,
  TIPOS_PRUEBA,
} from "./constantes";

export type ParseResultado = number | null | undefined;

export function parseNota(valor: FormDataEntryValue | null): ParseResultado {
  const crudo = typeof valor === "string" ? valor.trim().replace(",", ".") : "";
  if (crudo === "") return null;
  const nota = Number(crudo);
  if (!Number.isFinite(nota) || nota < NOTA_MINIMA || nota > NOTA_MAXIMA) {
    return undefined;
  }
  return nota;
}

export function parsePeso(valor: FormDataEntryValue | null): ParseResultado {
  const crudo = typeof valor === "string" ? valor.trim().replace(",", ".") : "";
  if (crudo === "") return null;
  const peso = Number(crudo);
  if (!Number.isFinite(peso) || peso < 0 || peso > 100) return undefined;
  return peso;
}

export function extensionDe(nombre: string): string {
  const punto = nombre.lastIndexOf(".");
  if (punto <= 0 || punto === nombre.length - 1) return "";
  return nombre.slice(punto + 1).toLowerCase();
}

export function esExtensionPermitida(extension: string): boolean {
  return (EXTENSIONES_PERMITIDAS as readonly string[]).includes(extension);
}

export function esNombreSeguro(nombre: string): boolean {
  if (nombre.length === 0 || nombre.length > 255) return false;
  const prohibidos = /[\\/:*?"<>|\u0000-\u001f]/;
  if (prohibidos.test(nombre)) return false;
  return nombre !== "." && nombre !== "..";
}

export function parseFecha(valor: FormDataEntryValue | null): Date | null {
  if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return null;
  const fecha = new Date(`${valor}T00:00:00`);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

export function esEstadoValido(valor: FormDataEntryValue | null): boolean {
  return typeof valor === "string" && (ESTADOS as readonly string[]).includes(valor);
}

export function esTipoPruebaValido(valor: FormDataEntryValue | null): boolean {
  return typeof valor === "string" && (TIPOS_PRUEBA as readonly string[]).includes(valor);
}

export function esTamanoValido(bytes: number): boolean {
  return bytes > 0 && bytes <= TAMANO_MAXIMO_BYTES;
}
