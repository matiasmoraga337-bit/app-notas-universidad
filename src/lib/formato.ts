const fmtNota = new Intl.NumberFormat("es-CL", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const fmtFechaMediana = new Intl.DateTimeFormat("es-CL", { dateStyle: "medium" });
const fmtFechaCorta = new Intl.DateTimeFormat("es-CL", {
  day: "2-digit",
  month: "short",
});
const fmtHora = new Intl.DateTimeFormat("es-CL", {
  hour: "2-digit",
  minute: "2-digit",
});

export function notaATexto(nota: number | null): string {
  return nota === null ? "—" : fmtNota.format(nota);
}

export function fechaMediana(fecha: Date): string {
  return fmtFechaMediana.format(fecha);
}

export function fechaCorta(fecha: Date): string {
  return fmtFechaCorta.format(fecha);
}

export function fechaCortaConHora(fecha: Date): string {
  return `${fmtFechaCorta.format(fecha)} · ${fmtHora.format(fecha)}`;
}

export function bytesLegibles(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function inputFecha(fecha: Date): string {
  const año = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${año}-${mes}-${dia}`;
}

export function nombreMes(mes: number): string {
  const nombres = [
    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre",
  ];
  return nombres[mes] ?? "";
}

export function capitalizar(texto: string): string {
  return texto.length === 0 ? texto : texto[0].toUpperCase() + texto.slice(1);
}
