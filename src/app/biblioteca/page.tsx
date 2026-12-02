import Link from "next/link";
import { eliminarArchivo } from "./actions";
import { prisma } from "@/lib/prisma";
import { CLASES_TEXTO_ESTADO, ETIQUETA_ESTADO, type Estado } from "@/lib/constantes";
import { bytesLegibles, fechaMediana } from "@/lib/formato";
import { SubirArchivos } from "@/components/SubirArchivos";

export const metadata = { title: "Biblioteca · App de notas" };

export default async function BibliotecaPage({
  searchParams,
}: {
  searchParams: Promise<{ asignatura?: string }>;
}) {
  const { asignatura: parametro } = await searchParams;
  const asignaturaId = parametro ? Number(parametro) : NaN;

  const asignaturas = await prisma.asignatura.findMany({
    orderBy: [{ semestre: "asc" }, { tav: "desc" }, { codigo: "asc" }],
    select: {
      id: true,
      codigo: true,
      nombre: true,
      semestre: true,
      estado: true,
      _count: { select: { archivos: true } },
    },
  });

  const seleccionada =
    Number.isInteger(asignaturaId) && asignaturaId > 0
      ? await prisma.asignatura.findUnique({
          where: { id: asignaturaId },
          include: {
            archivos: { orderBy: { creadoEn: "desc" } },
          },
        })
      : null;

  const semestres = new Map<number, typeof asignaturas>();
  for (const asignatura of asignaturas) {
    const grupo = semestres.get(asignatura.semestre) ?? [];
    grupo.push(asignatura);
    semestres.set(asignatura.semestre, grupo);
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Biblioteca</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Tus archivos de cada ramo, guardados en el disco de tu computador.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="flex flex-col gap-4">
          {[...semestres.entries()].map(([semestre, items]) => (
            <section key={semestre}>
              <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                Semestre {semestre}
              </h2>
              <ul className="mt-2 flex flex-col gap-1">
                {items.map((a) => {
                  const estado = (a.estado in CLASES_TEXTO_ESTADO
                    ? a.estado
                    : "PENDIENTE") as Estado;
                  const activo = seleccionada?.id === a.id;
                  return (
                    <li key={a.id}>
                      <Link
                        href={`/biblioteca?asignatura=${a.id}`}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
                          activo
                            ? "border-emerald-500 bg-emerald-50"
                            : "border-transparent hover:border-zinc-300 hover:bg-white"
                        }`}
                      >
                        <span className="min-w-0 truncate font-medium">
                          {a.nombre}
                        </span>
                        <span className="flex shrink-0 items-center gap-1.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${CLASES_TEXTO_ESTADO[estado]}`}
                          >
                            {a._count.archivos}
                          </span>
                          <span className="text-[10px] text-zinc-300">
                            {ETIQUETA_ESTADO[estado].slice(0, 4)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </aside>

        <section className="flex flex-col gap-5">
          {!seleccionada ? (
            <div className="grid place-items-center rounded-xl border border-dashed border-zinc-300 bg-white p-16 text-center">
              <p className="text-sm text-zinc-500">
                Elige una asignatura de la lista para ver y subir sus archivos.
              </p>
            </div>
          ) : (
            <>
              <div>
                <h2 className="text-lg font-semibold">{seleccionada.nombre}</h2>
                <p className="text-sm text-zinc-500">
                  <span className="font-mono">{seleccionada.codigo}</span> ·
                  Semestre {seleccionada.semestre}
                </p>
              </div>

              <SubirArchivos asignaturaId={seleccionada.id} />

              {seleccionada.archivos.length === 0 ? (
                <p className="rounded-xl border border-zinc-200 bg-white p-6 text-center text-sm text-zinc-500">
                  Todavía no hay archivos para este ramo.
                </p>
              ) : (
                <ul className="flex flex-col divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-white">
                  {seleccionada.archivos.map((archivo) => (
                    <li
                      key={archivo.id}
                      className="flex items-center gap-3 px-4 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/biblioteca/${archivo.id}`}
                          className="block truncate text-sm font-medium hover:text-emerald-600"
                        >
                          {archivo.nombreOriginal}
                        </Link>
                        <p className="text-xs text-zinc-500">
                          .{archivo.extension} ·{" "}
                          {bytesLegibles(archivo.tamanoBytes)} ·{" "}
                          {fechaMediana(archivo.creadoEn)}
                          {archivo.etiqueta && (
                            <span className="ml-1.5 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600">
                              {archivo.etiqueta}
                            </span>
                          )}
                        </p>
                      </div>
                      <a
                        href={`/api/archivos/${archivo.id}?desc=1`}
                        download={archivo.nombreOriginal}
                        className="shrink-0 rounded-lg border border-zinc-300 px-2.5 py-1 text-xs font-medium text-zinc-600 hover:border-emerald-400"
                      >
                        Descargar
                      </a>
                      <form action={eliminarArchivo}>
                        <input type="hidden" name="id" value={archivo.id} />
                        <button
                          type="submit"
                          className="shrink-0 rounded-lg px-2 py-1 text-xs text-zinc-400 hover:bg-red-50 hover:text-red-600"
                        >
                          Eliminar
                        </button>
                      </form>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
