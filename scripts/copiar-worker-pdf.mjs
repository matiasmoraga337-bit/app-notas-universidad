import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";

const origen = path.join(
  process.cwd(),
  "node_modules",
  "pdfjs-dist",
  "build",
  "pdf.worker.min.mjs",
);
const destino = path.join(process.cwd(), "public", "pdf.worker.min.mjs");

try {
  if (existsSync(origen)) {
    mkdirSync(path.dirname(destino), { recursive: true });
    copyFileSync(origen, destino);
    console.log("Worker de pdfjs copiado a public/pdf.worker.min.mjs");
  } else {
    console.log(
      "pdfjs-dist aún no está instalado: se omitió la copia del worker",
    );
  }
} catch (error) {
  console.warn("No se pudo copiar el worker de pdfjs:", error);
}
