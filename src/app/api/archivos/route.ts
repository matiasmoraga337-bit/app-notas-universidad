import { randomUUID } from "node:crypto";
import { createWriteStream } from "node:fs";
import { mkdir, unlink } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import type { ReadableStream as ReadableStreamWeb } from "node:stream/web";
import { pipeline } from "node:stream/promises";
import { prisma } from "@/lib/prisma";
import { RAIZ_ARCHIVOS } from "@/lib/archivos";
import { TAMANO_MAXIMO_BYTES } from "@/lib/constantes";
import {
  esExtensionPermitida,
  esNombreSeguro,
  esTamanoValido,
  extensionDe,
} from "@/lib/validadores";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (
    origin &&
    !/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(origin)
  ) {
    return Response.json({ error: "Origen no permitido" }, { status: 403 });
  }

  const longitud = Number(request.headers.get("content-length") ?? 0);
  if (longitud > TAMANO_MAXIMO_BYTES + 1024) {
    return Response.json(
      { error: "El archivo supera 200 MB" },
      { status: 413 },
    );
  }

  const form = await request.formData();
  const archivo = form.get("archivo");
  const asignaturaId = Number(form.get("asignaturaId"));

  if (!(archivo instanceof File)) {
    return Response.json({ error: "Falta el archivo" }, { status: 400 });
  }
  if (!Number.isInteger(asignaturaId) || asignaturaId <= 0) {
    return Response.json({ error: "Asignatura inválida" }, { status: 400 });
  }
  if (!esNombreSeguro(archivo.name)) {
    return Response.json({ error: "Nombre de archivo inválido" }, { status: 400 });
  }

  const extension = extensionDe(archivo.name);
  if (!esExtensionPermitida(extension)) {
    return Response.json(
      { error: `Formato .${extension || "?"} no permitido` },
      { status: 415 },
    );
  }
  if (archivo.size === 0) {
    return Response.json({ error: "El archivo está vacío" }, { status: 400 });
  }
  if (!esTamanoValido(archivo.size)) {
    return Response.json({ error: "El archivo supera 200 MB" }, { status: 413 });
  }

  const asignatura = await prisma.asignatura.findUnique({
    where: { id: asignaturaId },
  });
  if (!asignatura) {
    return Response.json({ error: "Asignatura no existe" }, { status: 404 });
  }

  const directorio = path.join(RAIZ_ARCHIVOS, String(asignaturaId));
  await mkdir(directorio, { recursive: true });

  const nombreDisco = `${randomUUID()}.${extension}`;
  const destino = path.join(directorio, nombreDisco);
  try {
    await pipeline(
      Readable.fromWeb(archivo.stream() as unknown as ReadableStreamWeb),
      createWriteStream(destino),
    );
  } catch (error) {
    await unlink(destino).catch(() => undefined);
    throw error;
  }

  const registro = await prisma.archivo.create({
    data: {
      nombreOriginal: archivo.name,
      nombreDisco,
      extension,
      tamanoBytes: archivo.size,
      asignaturaId,
    },
    select: { id: true },
  });

  return Response.json({ id: registro.id }, { status: 201 });
}
