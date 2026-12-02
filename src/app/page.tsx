import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { avanceMalla, esAprobado, promedio } from "@/lib/notas";
import { ETIQUETA_TIPO, type TipoPrueba } from "@/lib/constantes";
import { fechaCorta, notaATexto } from "@/lib/formato";

export const metadata = { title: "Inicio · App de notas" };
export const dynamic = "force-dynamic";

export default async function InicioPage() {
  const asignaturas = await prisma.asignatura.findMany({
    select: { id: true, nombre: true, estado: true, pruebas: true },
    orderBy: { semestre: "asc" },
  });

  const hoy = new Date();
  const inicioHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());

  const proximas = await prisma.prueba.findMany({
    where: { fecha: { gte: inicioHoy } },
    orderBy: { fecha: "asc" },
    take: 6,
    include: { asignatura: { select: { nombre: true, codigo: true } } },
  });

  const total = asignaturas.length;
  const aprobadas = asignaturas.filter((a) => a.estado === "APROBADA").length;
  const cursando = asignaturas.filter((a) => a.estado === "CURSANDO");

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Resumen de tu carrera
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Ingeniería Civil Informática · Malla 2019
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-2">
          <span className="text-3xl font-bold tabular-nums text-emerald-600">
            {avanceMalla(total, aprobadas)}%
          </span>
          <span className="text-xs leading-tight text-zinc-500">
            malla avanzada
            <br />({aprobadas} de {total} ramos)
          </span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-zinc-200 bg-white p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Próximas pruebas
          </h2>
          {proximas.length === 0 ? (
            <p className="mt-3 text-sm text-zinc-500">
              No tienes pruebas agendadas. Agrégalas desde el{" "}
              <Link
                href="/calendario"
                className="text-emerald-600 hover:underline"
              >
                calendario
              </Link>
              .
            </p>
          ) : (
            <ul className="mt-3 flex flex-col divide-y divide-zinc-100">
              {proximas.map((prueba) => (
                <li
                  key={prueba.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {prueba.titulo}
                    </p>
                    <p className="truncate text-xs text-zinc-500">
                      {ETIQUETA_TIPO[prueba.tipo as TipoPrueba]} ·{" "}
                      {prueba.asignatura.nombre}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-zinc-100 px-2.5 py-1 text-xs font-medium tabular-nums text-zinc-700">
                    {fechaCorta(prueba.fecha)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Ramos en curso
          </h2>
          {cursando.length === 0 ? (
            <p className="mt-3 text-sm text-zinc-500">
              Ningún ramo marcado como{" "}
              <span className="font-medium text-amber-700">cursando</span>.
              Cámbialo desde el detalle de cada asignatura en la{" "}
              <Link href="/malla" className="text-emerald-600 hover:underline">
                malla
              </Link>
              .
            </p>
          ) : (
            <ul className="mt-3 flex flex-col divide-y divide-zinc-100">
              {cursando.map((asignatura) => {
                const nota = promedio(asignatura.pruebas);
                return (
                  <li
                    key={asignatura.id}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <Link
                      href={`/malla/${asignatura.id}`}
                      className="min-w-0 truncate text-sm font-medium hover:text-emerald-600"
                    >
                      {asignatura.nombre}
                    </Link>
                    {nota !== null ? (
                      <span
                        className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold tabular-nums ${
                          esAprobado(nota)
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {notaATexto(nota)}
                      </span>
                    ) : (
                      <span className="shrink-0 text-xs text-zinc-400">
                        sin notas
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <section className="rounded-xl border border-zinc-200 bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
          Accesos rápidos
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <Link
            href="/malla"
            className="rounded-lg border border-zinc-200 p-4 transition-colors hover:border-emerald-400"
          >
            <p className="font-medium">Malla curricular</p>
            <p className="mt-1 text-xs text-zinc-500">
              Estados por color, notas y prerrequisitos
            </p>
          </Link>
          <Link
            href="/biblioteca"
            className="rounded-lg border border-zinc-200 p-4 transition-colors hover:border-emerald-400"
          >
            <p className="font-medium">Biblioteca</p>
            <p className="mt-1 text-xs text-zinc-500">
              PDF, Word, PPT y Markdown por asignatura
            </p>
          </Link>
          <Link
            href="/calendario"
            className="rounded-lg border border-zinc-200 p-4 transition-colors hover:border-emerald-400"
          >
            <p className="font-medium">Calendario</p>
            <p className="mt-1 text-xs text-zinc-500">
              Agenda controles, pruebas y exámenes
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}
