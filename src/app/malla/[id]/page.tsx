import Link from "next/link";
import { notFound } from "next/navigation";
import { cambiarEstado } from "@/app/actions/asignaturas";
import {
  crearPrueba,
  eliminarPrueba,
  guardarNota,
} from "@/app/actions/pruebas";
import { prisma } from "@/lib/prisma";
import { esAprobado, promedio } from "@/lib/notas";
import {
  CLASES_TEXTO_ESTADO,
  ESTADOS,
  ETIQUETA_ESTADO,
  ETIQUETA_TIPO,
  TIPO_CORREQUISITO,
  TIPO_PRERREQUISITO,
  TIPOS_PRUEBA,
  type Estado,
  type TipoPrueba,
} from "@/lib/constantes";
import {
  fechaMediana,
  inputFecha,
  notaATexto,
} from "@/lib/formato";

export default async function AsignaturaPage({
  params,
}: PageProps<"/malla/[id]">) {
  const { id } = await params;
  const asignaturaId = Number(id);
  if (!Number.isInteger(asignaturaId) || asignaturaId <= 0) notFound();

  const asignatura = await prisma.asignatura.findUnique({
    where: { id: asignaturaId },
    include: {
      pruebas: { orderBy: { fecha: "asc" } },
      requiere: {
        include: { requisito: { select: { id: true, codigo: true, nombre: true, estado: true } } },
      },
      requeridaPor: {
        include: { asignatura: { select: { id: true, codigo: true, nombre: true, estado: true } } },
      },
      archivos: { select: { id: true } },
    },
  });
  if (!asignatura) notFound();

  const estado = (asignatura.estado in CLASES_TEXTO_ESTADO
    ? asignatura.estado
    : "PENDIENTE") as Estado;
  const nota = promedio(asignatura.pruebas);
  const prerrequisitos = asignatura.requiere.filter(
    (r) => r.tipo === TIPO_PRERREQUISITO,
  );
  const correquisitos = asignatura.requiere.filter(
    (r) => r.tipo === TIPO_CORREQUISITO,
  );
  const hoy = inputFecha(new Date());

  return (
    <div className="flex flex-col gap-8">
      <div>
        <Link
          href="/malla"
          className="text-sm text-zinc-500 hover:text-emerald-600"
        >
          ← Volver a la malla
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">
            {asignatura.nombre}
          </h1>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${CLASES_TEXTO_ESTADO[estado]}`}
          >
            {ETIQUETA_ESTADO[estado]}
          </span>
        </div>
        <p className="mt-1 text-sm text-zinc-500">
          <span className="font-mono">{asignatura.codigo}</span> · Semestre{" "}
          {asignatura.semestre}
          {asignatura.tav && " · Práctica (TAV)"} ·{" "}
          {asignatura.horasTeo + asignatura.horasAyu + asignatura.horasLab} h
          académicas
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="flex flex-col gap-6">
          <section className="rounded-xl border border-zinc-200 bg-white p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Editar asignatura
            </h2>
            <form action={cambiarEstado} className="mt-3 flex items-center gap-2">
              <input type="hidden" name="id" value={asignatura.id} />
              <select
                name="estado"
                defaultValue={estado}
                className="flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
              >
                {ESTADOS.map((e) => (
                  <option key={e} value={e}>
                    {ETIQUETA_ESTADO[e]}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700"
              >
                Guardar estado
              </button>
            </form>
            {asignatura.profesor && (
              <p className="mt-3 text-sm text-zinc-600">
                Profesor:{" "}
                <span className="font-medium">{asignatura.profesor}</span>
              </p>
            )}
          </section>

          <section className="rounded-xl border border-zinc-200 bg-white p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Requisitos
            </h2>
            {prerrequisitos.length === 0 && correquisitos.length === 0 ? (
              <p className="mt-2 text-sm text-zinc-500">
                Sin requisitos (ramo de entrada).
              </p>
            ) : (
              <div className="mt-2 flex flex-col gap-2 text-sm">
                {prerrequisitos.map((r) => (
                  <Link
                    key={r.id}
                    href={`/malla/${r.requisito.id}`}
                    className="flex items-center justify-between gap-2 rounded-lg bg-zinc-50 px-3 py-2 hover:bg-zinc-100"
                  >
                    <span className="truncate">{r.requisito.nombre}</span>
                    <span className="shrink-0 text-xs text-zinc-400">
                      {r.requisito.estado === "APROBADA" ? "✓" : "—"}
                    </span>
                  </Link>
                ))}
                {correquisitos.map((r) => (
                  <Link
                    key={`cor-${r.id}`}
                    href={`/malla/${r.requisito.id}`}
                    className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-zinc-300 px-3 py-2 hover:bg-zinc-50"
                  >
                    <span className="truncate">
                      Correquisito: {r.requisito.nombre}
                    </span>
                  </Link>
                ))}
              </div>
            )}
            {asignatura.requeridaPor.length > 0 && (
              <>
                <h3 className="mt-4 text-xs font-semibold uppercase tracking-wide text-zinc-400">
                  Es requisito de
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {asignatura.requeridaPor.map((r) => (
                    <Link
                      key={`req-${r.id}`}
                      href={`/malla/${r.asignatura.id}`}
                      className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-600 hover:bg-zinc-200"
                    >
                      {r.asignatura.nombre}
                    </Link>
                  ))}
                </div>
              </>
            )}
          </section>

          <section className="rounded-xl border border-zinc-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                Archivos
              </h2>
              <span className="text-sm font-semibold tabular-nums text-zinc-700">
                {asignatura.archivos.length}
              </span>
            </div>
            <Link
              href={`/biblioteca?asignatura=${asignatura.id}`}
              className="mt-3 inline-block rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:border-emerald-400"
            >
              Ver y subir archivos en la biblioteca →
            </Link>
          </section>
        </div>

        <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Pruebas y calificaciones
            </h2>
            {nota !== null && (
              <span
                className={`rounded-lg px-3 py-1 text-sm font-bold tabular-nums ${
                  esAprobado(nota)
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-red-100 text-red-700"
                }`}
              >
                Promedio: {notaATexto(nota)}
              </span>
            )}
          </div>

          {asignatura.pruebas.length === 0 ? (
            <p className="text-sm text-zinc-500">
              Sin pruebas registradas. Agrega la primera abajo.
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-zinc-100">
              {asignatura.pruebas.map((prueba) => (
                <li
                  key={prueba.id}
                  className="flex items-center gap-3 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {prueba.titulo}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {ETIQUETA_TIPO[prueba.tipo as TipoPrueba]} ·{" "}
                      {fechaMediana(prueba.fecha)}
                      {prueba.peso !== null && ` · peso ${prueba.peso}%`}
                    </p>
                  </div>
                  <form
                    action={guardarNota}
                    className="flex items-center gap-1.5"
                  >
                    <input type="hidden" name="id" value={prueba.id} />
                    <input
                      type="number"
                      name="nota"
                      min="1"
                      max="7"
                      step="0.1"
                      placeholder="—"
                      defaultValue={prueba.nota === null ? "" : prueba.nota}
                      className="w-20 rounded-lg border border-zinc-300 px-2 py-1.5 text-center text-sm tabular-nums"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-900"
                    >
                      Nota
                    </button>
                  </form>
                  <form action={eliminarPrueba}>
                    <input type="hidden" name="id" value={prueba.id} />
                    <button
                      type="submit"
                      className="rounded-lg px-2 py-1.5 text-xs text-zinc-400 hover:bg-red-50 hover:text-red-600"
                      title="Eliminar prueba"
                    >
                      Eliminar
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}

          <form
            action={crearPrueba}
            className="mt-auto flex flex-wrap items-end gap-2 border-t border-zinc-100 pt-4"
          >
            <input
              type="hidden"
              name="asignaturaId"
              value={asignatura.id}
            />
            <label className="flex flex-col gap-1 text-xs text-zinc-500">
              Título
              <input
                type="text"
                name="titulo"
                required
                maxLength={120}
                placeholder="Control 1"
                className="w-36 rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-zinc-500">
              Tipo
              <select
                name="tipo"
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900"
              >
                {TIPOS_PRUEBA.map((t) => (
                  <option key={t} value={t}>
                    {ETIQUETA_TIPO[t]}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs text-zinc-500">
              Fecha
              <input
                type="date"
                name="fecha"
                required
                defaultValue={hoy}
                className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-zinc-500">
              Peso %
              <input
                type="number"
                name="peso"
                min="0"
                max="100"
                step="0.5"
                placeholder="opcional"
                className="w-24 rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900"
              />
            </label>
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
            >
              Agregar prueba
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
