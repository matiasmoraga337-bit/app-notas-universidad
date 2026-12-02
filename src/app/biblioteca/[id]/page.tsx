import Link from "next/link";
import { notFound } from "next/navigation";
import { eliminarArchivo, guardarEtiqueta } from "../actions";
import { prisma } from "@/lib/prisma";
import { bytesLegibles, fechaMediana } from "@/lib/formato";
import { EXTENSIONES_CON_VISOR } from "@/lib/constantes";
import { VisorArchivo } from "@/components/VisorArchivo";

export const metadata = { title: "Visor · App de notas" };

export default async function ArchivoPage({
  params,
}: PageProps<"/biblioteca/[id]">) {
  const { id } = await params;
  const archivoId = Number(id);
  if (!Number.isInteger(archivoId) || archivoId <= 0) notFound();

  const archivo = await prisma.archivo.findUnique({
    where: { id: archivoId },
    include: {
      asignatura: {
        select: { id: true, nombre: true, codigo: true, semestre: true },
      },
    },
  });
  if (!archivo) notFound();

  const conVisor = (EXTENSIONES_CON_VISOR as readonly string[]).includes(
    archivo.extension,
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={`/biblioteca?asignatura=${archivo.asignatura.id}`}
            className="text-sm text-zinc-500 hover:text-emerald-600"
          >
            ← Volver a {archivo.asignatura.nombre}
          </Link>
          <h1 className="mt-1 truncate text-xl font-semibold tracking-tight">
            {archivo.nombreOriginal}
          </h1>
          <p className="text-xs text-zinc-500">
            <span className="font-mono">{archivo.asignatura.codigo}</span> ·{" "}
            {bytesLegibles(archivo.tamanoBytes)} · subido el{" "}
            {fechaMediana(archivo.creadoEn)}
            {archivo.etiqueta && (
              <span className="ml-1.5 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600">
                {archivo.etiqueta}
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={`/api/archivos/${archivo.id}?desc=1`}
            download={archivo.nombreOriginal}
            className="rounded-lg bg-zinc-800 px-3.5 py-2 text-sm font-medium text-white hover:bg-zinc-900"
          >
            Descargar / abrir nativo
          </a>
          <form action={eliminarArchivo}>
            <input type="hidden" name="id" value={archivo.id} />
            <input type="hidden" name="desdeVisor" value="1" />
            <button
              type="submit"
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-600 hover:border-red-400 hover:text-red-600"
            >
              Eliminar
            </button>
          </form>
        </div>
      </div>

      {!conVisor && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Los formatos .{archivo.extension} no tienen vista previa integrada
          (formatos antiguos u otros). Usa el botón de descarga.
        </p>
      )}

      <VisorArchivo
        id={archivo.id}
        nombre={archivo.nombreOriginal}
        extension={archivo.extension}
      />

      <form
        action={guardarEtiqueta}
        className="flex items-end gap-2 rounded-xl border border-zinc-200 bg-white p-4"
      >
        <input type="hidden" name="id" value={archivo.id} />
        <label className="flex flex-col gap-1 text-xs text-zinc-500">
          Etiqueta de estudio (p. ej. «control 2», «guía»)
          <input
            type="text"
            name="etiqueta"
            maxLength={60}
            defaultValue={archivo.etiqueta ?? ""}
            placeholder="Sin etiqueta"
            className="w-64 rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900"
          />
        </label>
        <button
          type="submit"
          className="rounded-lg bg-zinc-800 px-3.5 py-2 text-sm font-medium text-white hover:bg-zinc-900"
        >
          Guardar etiqueta
        </button>
      </form>
    </div>
  );
}
