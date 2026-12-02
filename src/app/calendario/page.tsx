import Link from "next/link";
import { crearPrueba, eliminarPrueba, guardarNota } from "@/app/actions/pruebas";
import { prisma } from "@/lib/prisma";
import {
  ETIQUETA_TIPO,
  TIPOS_PRUEBA,
  type TipoPrueba,
} from "@/lib/constantes";
import {
  capitalizar,
  fechaMediana,
  inputFecha,
  nombreMes,
  notaATexto,
} from "@/lib/formato";

export const metadata = { title: "Calendario · App de notas" };

const DIAS_SEMANA = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

const CLASES_TIPO: Record<TipoPrueba, string> = {
  CONTROL: "bg-sky-100 text-sky-800 border-sky-300",
  PRUEBA: "bg-amber-100 text-amber-800 border-amber-300",
  EXAMEN: "bg-red-100 text-red-800 border-red-300",
  ENTREGA: "bg-violet-100 text-violet-800 border-violet-300",
  OTRA: "bg-zinc-100 text-zinc-700 border-zinc-300",
};

function inicioDeSemana(fecha: Date): Date {
  const copia = new Date(fecha);
  const dia = (copia.getDay() + 6) % 7;
  copia.setDate(copia.getDate() - dia);
  return copia;
}

function mismaDia(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function claveMes(fecha: Date): string {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}`;
}

function parseMes(valor: string | undefined): Date {
  if (valor && /^\d{4}-\d{2}$/.test(valor)) {
    const [año, mes] = valor.split("-").map(Number);
    if (mes >= 1 && mes <= 12) return new Date(año, mes - 1, 1);
  }
  const hoy = new Date();
  return new Date(hoy.getFullYear(), hoy.getMonth(), 1);
}

export default async function CalendarioPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string }>;
}) {
  const { mes: mesParam } = await searchParams;
  const mesActual = parseMes(mesParam);

  const inicioMes = new Date(mesActual.getFullYear(), mesActual.getMonth(), 1);
  const finMes = new Date(mesActual.getFullYear(), mesActual.getMonth() + 1, 0);

  const desde = inicioDeSemana(inicioMes);
  const hasta = new Date(finMes);
  hasta.setDate(hasta.getDate() + (6 - ((hasta.getDay() + 6) % 7)));

  const [pruebasMes, asignaturas] = await Promise.all([
    prisma.prueba.findMany({
      where: { fecha: { gte: desde, lte: hasta } },
      orderBy: { fecha: "asc" },
      include: {
        asignatura: { select: { id: true, nombre: true, codigo: true } },
      },
    }),
    prisma.asignatura.findMany({
      where: { estado: { not: "APROBADA" } },
      orderBy: [{ semestre: "asc" }, { codigo: "asc" }],
      select: { id: true, nombre: true, semestre: true, estado: true },
    }),
  ]);

  const dias: Date[] = [];
  const cursor = new Date(desde);
  while (cursor <= hasta) {
    dias.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }

  const delMes = pruebasMes.filter(
    (p) =>
      p.fecha.getMonth() === mesActual.getMonth() &&
      p.fecha.getFullYear() === mesActual.getFullYear(),
  );

  const semanas: Date[][] = [];
  for (let i = 0; i < dias.length; i += 7) {
    semanas.push(dias.slice(i, i + 7));
  }

  const hoy = new Date();

  const mesAnterior = new Date(mesActual);
  mesAnterior.setMonth(mesAnterior.getMonth() - 1);
  const mesSiguiente = new Date(mesActual);
  mesSiguiente.setMonth(mesSiguiente.getMonth() + 1);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Calendario</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Agenda controles, pruebas, exámenes y entregas por ramo.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/calendario?mes=${claveMes(mesAnterior)}`}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:border-emerald-400"
          >
            ← {capitalizar(nombreMes(mesAnterior.getMonth()))}
          </Link>
          <span className="min-w-44 text-center text-sm font-semibold">
            {capitalizar(nombreMes(mesActual.getMonth()))}{" "}
            {mesActual.getFullYear()}
          </span>
          <Link
            href={`/calendario?mes=${claveMes(mesSiguiente)}`}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:border-emerald-400"
          >
            {capitalizar(nombreMes(mesSiguiente.getMonth()))} →
          </Link>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.8fr_1fr]">
        <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
          <div className="grid grid-cols-7 border-b border-zinc-200 bg-zinc-50">
            {DIAS_SEMANA.map((dia) => (
              <span
                key={dia}
                className="py-2 text-center text-xs font-semibold uppercase tracking-wide text-zinc-400"
              >
                {dia}
              </span>
            ))}
          </div>
          {semanas.map((semana, i) => (
            <div
              key={i}
              className="grid grid-cols-7 border-b border-zinc-100 last:border-b-0"
            >
              {semana.map((dia) => {
                const deEsteMes = dia.getMonth() === mesActual.getMonth();
                const esHoy = mismaDia(dia, hoy);
                const delDia = pruebasMes.filter((p) => mismaDia(p.fecha, dia));
                return (
                  <div
                    key={dia.toISOString()}
                    className={`flex min-h-24 flex-col gap-1 border-r border-zinc-100 p-1.5 last:border-r-0 ${
                      deEsteMes ? "bg-white" : "bg-zinc-50/60"
                    }`}
                  >
                    <span
                      className={`w-fit rounded-full px-1.5 text-xs tabular-nums ${
                        esHoy
                          ? "bg-emerald-600 font-bold text-white"
                          : deEsteMes
                            ? "text-zinc-600"
                            : "text-zinc-300"
                      }`}
                    >
                      {dia.getDate()}
                    </span>
                    <div className="flex flex-col gap-1">
                      {delDia.map((prueba) => (
                        <Link
                          key={prueba.id}
                          href={`/malla/${prueba.asignatura.id}`}
                          className={`truncate rounded border px-1.5 py-0.5 text-[11px] font-medium leading-tight ${CLASES_TIPO[prueba.tipo as TipoPrueba]}`}
                          title={`${prueba.titulo} · ${prueba.asignatura.nombre}`}
                        >
                          {prueba.titulo}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </section>

        <div className="flex flex-col gap-5">
          <section className="rounded-xl border border-zinc-200 bg-white p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Nueva prueba
            </h2>
            <form
              action={crearPrueba}
              className="mt-3 flex flex-col gap-2 text-sm"
            >
              <label className="flex flex-col gap-1 text-xs text-zinc-500">
                Asignatura
                <select
                  name="asignaturaId"
                  required
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900"
                >
                  {asignaturas.map((a) => (
                    <option key={a.id} value={a.id}>
                      S{a.semestre} · {a.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs text-zinc-500">
                Título
                <input
                  type="text"
                  name="titulo"
                  required
                  maxLength={120}
                  placeholder="Control 1"
                  className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900"
                />
              </label>
              <div className="flex gap-2">
                <label className="flex flex-1 flex-col gap-1 text-xs text-zinc-500">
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
                <label className="flex flex-1 flex-col gap-1 text-xs text-zinc-500">
                  Fecha
                  <input
                    type="date"
                    name="fecha"
                    required
                    defaultValue={inputFecha(new Date())}
                    className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1 text-xs text-zinc-500">
                Peso % (opcional, para el promedio ponderado)
                <input
                  type="number"
                  name="peso"
                  min="0"
                  max="100"
                  step="0.5"
                  placeholder="—"
                  className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900"
                />
              </label>
              <button
                type="submit"
                className="mt-1 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
              >
                Agendar prueba
              </button>
            </form>
          </section>

          <section className="rounded-xl border border-zinc-200 bg-white p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Pruebas de este mes ({delMes.length})
            </h2>
            {delMes.length === 0 ? (
              <p className="mt-2 text-sm text-zinc-500">
                Sin pruebas este mes.
              </p>
            ) : (
              <ul className="mt-2 flex flex-col divide-y divide-zinc-100">
                {delMes.map((prueba) => (
                  <li key={prueba.id} className="flex items-center gap-2 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {prueba.titulo}
                      </p>
                      <p className="truncate text-xs text-zinc-500">
                        {fechaMediana(prueba.fecha)} ·{" "}
                        {prueba.asignatura.nombre}
                        {prueba.peso !== null && ` · ${prueba.peso}%`}
                      </p>
                    </div>
                    <form
                      action={guardarNota}
                      className="flex items-center gap-1"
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
                        className="w-16 rounded-lg border border-zinc-300 px-1.5 py-1 text-center text-xs tabular-nums"
                        title={`Nota: ${notaATexto(prueba.nota)}`}
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-zinc-800 px-2 py-1 text-xs font-medium text-white hover:bg-zinc-900"
                      >
                        Nota
                      </button>
                    </form>
                    <form action={eliminarPrueba}>
                      <input type="hidden" name="id" value={prueba.id} />
                      <button
                        type="submit"
                        className="rounded-lg px-1.5 py-1 text-xs text-zinc-400 hover:bg-red-50 hover:text-red-600"
                        title="Eliminar prueba"
                      >
                        ✕
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
