export const ESTADOS = ["PENDIENTE", "CURSANDO", "APROBADA", "REPROBADA"] as const;
export type Estado = (typeof ESTADOS)[number];

export const ETIQUETA_ESTADO: Record<Estado, string> = {
  APROBADA: "Aprobada",
  CURSANDO: "Cursando",
  PENDIENTE: "Pendiente",
  REPROBADA: "Reprobada",
};

export const CLASES_TARJETA_ESTADO: Record<Estado, string> = {
  APROBADA: "border-emerald-400 bg-emerald-50 hover:border-emerald-600",
  CURSANDO: "border-amber-400 bg-amber-50 hover:border-amber-600",
  PENDIENTE: "border-zinc-200 bg-zinc-100 hover:border-zinc-400",
  REPROBADA: "border-red-400 bg-red-50 hover:border-red-600",
};

export const CLASES_TEXTO_ESTADO: Record<Estado, string> = {
  APROBADA: "bg-emerald-100 text-emerald-800",
  CURSANDO: "bg-amber-100 text-amber-800",
  PENDIENTE: "bg-zinc-200 text-zinc-600",
  REPROBADA: "bg-red-100 text-red-800",
};

export const TIPOS_PRUEBA = ["CONTROL", "PRUEBA", "EXAMEN", "ENTREGA", "OTRA"] as const;
export type TipoPrueba = (typeof TIPOS_PRUEBA)[number];

export const ETIQUETA_TIPO: Record<TipoPrueba, string> = {
  CONTROL: "Control",
  PRUEBA: "Prueba",
  EXAMEN: "Examen",
  ENTREGA: "Entrega",
  OTRA: "Otra",
};

export const TIPO_PRERREQUISITO = "PRERREQUISITO";
export const TIPO_CORREQUISITO = "CORREQUISITO";
export const TIPOS_REQUISITO = [TIPO_PRERREQUISITO, TIPO_CORREQUISITO] as const;
export type TipoRequisito = (typeof TIPOS_REQUISITO)[number];

export const NOTA_MINIMA = 1;
export const NOTA_MAXIMA = 7;
export const NOTA_APROBACION = 4;

export const EXTENSIONES_PERMITIDAS = [
  "pdf",
  "docx",
  "doc",
  "pptx",
  "ppt",
  "md",
  "txt",
  "xlsx",
  "xls",
  "csv",
  "png",
  "jpg",
  "jpeg",
  "gif",
  "webp",
  "zip",
] as const;

export const TAMANO_MAXIMO_BYTES = 200 * 1024 * 1024;

export const MIME_POR_EXTENSION: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  doc: "application/msword",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ppt: "application/vnd.ms-powerpoint",
  md: "text/markdown; charset=utf-8",
  txt: "text/plain; charset=utf-8",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  xls: "application/vnd.ms-excel",
  csv: "text/csv; charset=utf-8",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  zip: "application/zip",
};

export const EXTENSIONES_CON_VISOR = [
  "pdf",
  "docx",
  "pptx",
  "md",
  "txt",
  "png",
  "jpg",
  "jpeg",
  "gif",
  "webp",
];
