import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { esAprobado, promedio } from "@/lib/notas";
import {
  CLASES_TARJETA_ESTADO,
  ETIQUETA_ESTADO,
  type Estado,
} from "@/lib/constantes";
import { notaATexto } from "@/lib/formato";

export const metadata = { title: "Malla curricular · App de notas" };
export const dynamic = "force-dynamic";

type AsignaturaConPruebas = {
  id: number;
  codigo: string;
  nombre: string;
  semestre: number;
  tav: boolean;
  estado: string;
  pruebas: { nota: number | null; peso: number | null }[];
};

function TarjetaAsignatura({ asignatura }: { asignatura: AsignaturaConPruebas }) {
  const estado = (asignatura.estado in CLASES_TARJETA_ESTADO
    ? asignatura.estado
    : "PENDIENTE") as Estado;
  const nota = promedio(asignatura.pruebas);

  return (
    <Link
      href={`/malla/${asignatura.id}`}
      className={`block rounded-xl border p-3 transition-colors ${CLASES_TARJETA_ESTADO[estado]}`}
    >
      <p className="font-mono text-[11px] text-zinc-500">
        {asignatura.codigo}
        {asignatura.tav && (
          <span className="ml-1.5 rounded bg-amber-200/80 px-1.5 py-0.5 font-sans text-[10px] font-medium text-amber-900">
            TAV
          </span>
        )}
      </p>
      <p className="mt-0.5 text-sm font-medium leading-snug text-zinc-900">
        {asignatura.nombre}
      </p>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-[11px] text-zinc-500">
          {ETIQUETA_ESTADO[estado]}
        </span>
        {nota !== null && (
          <span
            className={`text-xs font-bold tabular-nums ${
              esAprobado(nota) ? "text-emerald-700" : "text-red-700"
            }`}
          >
            {notaATexto(nota)}
          </span>
        )}
      </div>
    </Link>
  );
}

export default async function MallaPage() {
  const asignaturas = await prisma.asignatura.findMany({
    orderBy: [{ semestre: "asc" }, { tav: "desc" }, { codigo: "asc" }],
    select: {
      id: true,
      codigo: true,
      nombre: true,
      semestre: true,
      tav: true,
      estado: true,
      pruebas: { select: { nota: true, peso: true } },
    },
  });

  const semestres = new Map<number, AsignaturaConPruebas[]>();
  for (const asignatura of asignaturas) {
    const grupo = semestres.get(asignatura.semestre) ?? [];
    grupo.push(asignatura);
    semestres.set(asignatura.semestre, grupo);
  }

  const leyenda = [
    { color: "bg-emerald-300", texto: "Aprobada" },
    { color: "bg-amber-300", texto: "Cursando" },
    { color: "bg-zinc-300", texto: "Pendiente" },
    { color: "bg-red-300", texto: "Reprobada" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Malla curricular
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Haz clic en un ramo para ver sus notas, prerrequisitos y archivos.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-zinc-500">
          {leyenda.map((item) => (
            <span key={item.texto} className="flex items-center gap-1.5">
              <span className={`size-2.5 rounded-full ${item.color}`} />
              {item.texto}
            </span>
          ))}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {[...semestres.entries()].map(([semestre, items]) => (
          <section key={semestre} className="flex flex-col gap-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
              Semestre {semestre}
            </h2>
            <div className="flex flex-col gap-2">
              {items.map((asignatura) => (
                <TarjetaAsignatura
                  key={asignatura.id}
                  asignatura={asignatura}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
