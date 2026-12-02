"use client";

import { DocxVisor } from "./visores/DocxVisor";
import { MdVisor } from "./visores/MdVisor";
import { PdfVisor } from "./visores/PdfVisor";
import { PptxVisor } from "./visores/PptxVisor";

const IMAGENES = ["png", "jpg", "jpeg", "gif", "webp"] as const;

export function VisorArchivo({
  id,
  nombre,
  extension,
}: {
  id: number;
  nombre: string;
  extension: string;
}) {
  const url = `/api/archivos/${id}`;

  if (extension === "pdf") {
    return <PdfVisor url={url} />;
  }
  if (extension === "docx") {
    return <DocxVisor url={url} />;
  }
  if (extension === "pptx") {
    return <PptxVisor url={url} />;
  }
  if (extension === "md" || extension === "txt") {
    return <MdVisor url={url} />;
  }
  if ((IMAGENES as readonly string[]).includes(extension)) {
    return (
      <div className="grid place-items-center overflow-auto rounded-xl border border-zinc-200 bg-zinc-50 p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt={nombre}
          className="max-h-[70vh] rounded-lg bg-white shadow-sm"
        />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 text-center">
      <p className="text-3xl">📄</p>
      <p className="mt-2 text-sm font-medium text-zinc-700">
        Sin vista previa para archivos .{extension}
      </p>
      <p className="mt-1 text-xs text-zinc-500">
        Descárgalo y ábrelo con la aplicación instalada en tu computador.
      </p>
    </div>
  );
}
