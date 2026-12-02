import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { prisma } from "@/lib/prisma";
import { RAIZ_ARCHIVOS } from "@/lib/archivos";
import { MIME_POR_EXTENSION } from "@/lib/constantes";

function cabeceraDisposition(nombreOriginal: string, descarga: boolean): string {
  const ascii = nombreOriginal
    .replace(/[^\x20-\x7e]/g, "_")
    .replace(/["\\]/g, "_");
  const tipo = descarga ? "attachment" : "inline";
  return `${tipo}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(nombreOriginal)}`;
}

export async function GET(
  request: Request,
  ctx: RouteContext<"/api/archivos/[id]">,
) {
  const { id } = await ctx.params;
  const archivoId = Number(id);
  if (!Number.isInteger(archivoId) || archivoId <= 0) {
    return new Response("Solicitud inválida", { status: 400 });
  }

  const registro = await prisma.archivo.findUnique({ where: { id: archivoId } });
  if (!registro) return new Response("No encontrado", { status: 404 });

  const ruta = path.join(
    RAIZ_ARCHIVOS,
    String(registro.asignaturaId),
    registro.nombreDisco,
  );

  let tamano: number;
  try {
    tamano = (await stat(ruta)).size;
  } catch {
    return new Response("Archivo faltante", { status: 410 });
  }

  // CSV siempre como descarga: evita formula injection al abrirlo en Excel
  const descarga =
    new URL(request.url).searchParams.get("desc") === "1" ||
    registro.extension === "csv";
  const mime = MIME_POR_EXTENSION[registro.extension] ?? "application/octet-stream";

  const flujo = Readable.toWeb(
    createReadStream(ruta),
  ) as unknown as ReadableStream<Uint8Array>;

  return new Response(flujo, {
    headers: {
      "Content-Type": mime,
      "Content-Length": String(tamano),
      "Content-Disposition": cabeceraDisposition(
        registro.nombreOriginal,
        descarga,
      ),
      "Cache-Control": "private, no-store",
    },
  });
}
