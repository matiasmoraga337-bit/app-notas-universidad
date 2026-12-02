import { NOTA_APROBACION } from "./constantes";

export type PruebaParaPromedio = {
  nota: number | null;
  peso: number | null;
};

export function promedio(pruebas: PruebaParaPromedio[]): number | null {
  const conNota = pruebas.filter((p) => p.nota !== null);
  if (conNota.length === 0) return null;

  const conPeso = conNota.filter((p) => (p.peso ?? 0) > 0);
  if (conPeso.length === conNota.length) {
    const totalPeso = conPeso.reduce((suma, p) => suma + (p.peso ?? 0), 0);
    if (totalPeso > 0) {
      const sumaPonderada = conPeso.reduce(
        (suma, p) => suma + (p.nota ?? 0) * (p.peso ?? 0),
        0,
      );
      return sumaPonderada / totalPeso;
    }
  }

  return conNota.reduce((suma, p) => suma + (p.nota ?? 0), 0) / conNota.length;
}

export function esAprobado(nota: number): boolean {
  return nota >= NOTA_APROBACION;
}

export function avanceMalla(total: number, aprobadas: number): number {
  if (total === 0) return 0;
  return Math.round((aprobadas / total) * 100);
}
