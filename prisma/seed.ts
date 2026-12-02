import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import {
  TIPO_CORREQUISITO,
  TIPO_PRERREQUISITO,
} from "../src/lib/constantes";
import { PrismaClient } from "../src/generated/prisma/client";

type AsignaturaSeed = {
  codigo: string;
  nombre: string;
  semestre: number;
  tav?: boolean;
  teo: number;
  ayu: number;
  lab: number;
  estado?: string;
};

const ASIGNATURAS: AsignaturaSeed[] = [
  { codigo: "INGE 1438", nombre: "Introducción al Cálculo", semestre: 1, teo: 8, ayu: 2, lab: 2, estado: "APROBADA" },
  { codigo: "INGE 1439", nombre: "Álgebra", semestre: 1, teo: 8, ayu: 2, lab: 2, estado: "APROBADA" },
  { codigo: "ICIF A001", nombre: "Introducción a la Informática", semestre: 1, teo: 0, ayu: 0, lab: 2, estado: "APROBADA" },
  { codigo: "INGE 1440", nombre: "Taller de Introducción a la Ingeniería", semestre: 1, teo: 0, ayu: 0, lab: 4, estado: "APROBADA" },
  { codigo: "ASIGESAP01", nombre: "Estrategias para el Aprendizaje", semestre: 1, teo: 4, ayu: 0, lab: 0, estado: "APROBADA" },

  { codigo: "INGE 1405", nombre: "Cálculo Diferencial e Integral", semestre: 2, teo: 8, ayu: 2, lab: 2, estado: "APROBADA" },
  { codigo: "INGE 1404", nombre: "Álgebra Lineal", semestre: 2, teo: 4, ayu: 2, lab: 2, estado: "APROBADA" },
  { codigo: "DQUI 1033", nombre: "Química General", semestre: 2, teo: 6, ayu: 2, lab: 0, estado: "APROBADA" },
  { codigo: "DQUI 1012", nombre: "Laboratorio de Química General", semestre: 2, teo: 0, ayu: 0, lab: 2, estado: "APROBADA" },
  { codigo: "INGE 1406", nombre: "Introducción a la Programación", semestre: 2, teo: 0, ayu: 0, lab: 6, estado: "APROBADA" },
  { codigo: "INGE 2202", nombre: "Taller de Trabajo en Equipo", semestre: 2, teo: 0, ayu: 0, lab: 2, estado: "APROBADA" },

  { codigo: "INGE 1408", nombre: "Cálculo Multivariable", semestre: 3, teo: 4, ayu: 2, lab: 2, estado: "APROBADA" },
  { codigo: "INGE 1410", nombre: "Mecánica", semestre: 3, teo: 4, ayu: 0, lab: 2, estado: "APROBADA" },
  { codigo: "INGE 1411", nombre: "Laboratorio de Mecánica", semestre: 3, teo: 0, ayu: 0, lab: 2, estado: "APROBADA" },
  { codigo: "INGE 1413", nombre: "Tecnologías Digitales para la Ingeniería", semestre: 3, teo: 0, ayu: 0, lab: 4, estado: "APROBADA" },
  { codigo: "ICIF C001", nombre: "Programación Orientada a Objetos", semestre: 3, teo: 0, ayu: 0, lab: 6, estado: "APROBADA" },
  { codigo: "INGE 1412", nombre: "Taller de Liderazgo y Negociación", semestre: 3, teo: 0, ayu: 0, lab: 4, estado: "APROBADA" },
  { codigo: "INGE 1409", nombre: "Inglés I", semestre: 3, teo: 0, ayu: 0, lab: 6, estado: "APROBADA" },

  { codigo: "INGE 1414", nombre: "Ecuaciones Diferenciales", semestre: 4, teo: 4, ayu: 2, lab: 2, estado: "APROBADA" },
  { codigo: "INGE 1415", nombre: "Electricidad y Magnetismo", semestre: 4, teo: 4, ayu: 0, lab: 2, estado: "APROBADA" },
  { codigo: "INGE 1417", nombre: "Laboratorio de Electricidad y Magnetismo", semestre: 4, teo: 0, ayu: 0, lab: 2, estado: "APROBADA" },
  { codigo: "INGE 1418", nombre: "Probabilidades para Ingeniería", semestre: 4, teo: 4, ayu: 0, lab: 2, estado: "APROBADA" },
  { codigo: "INGE 1420", nombre: "Taller de Programación Aplicada", semestre: 4, teo: 0, ayu: 0, lab: 6, estado: "APROBADA" },
  { codigo: "INGE 1419", nombre: "Taller de Ingeniería y Sustentabilidad", semestre: 4, teo: 0, ayu: 0, lab: 4, estado: "APROBADA" },
  { codigo: "INGE 1416", nombre: "Inglés II", semestre: 4, teo: 0, ayu: 0, lab: 6, estado: "APROBADA" },

  { codigo: "INGE 1421", nombre: "Estadística para Ingeniería", semestre: 5, teo: 4, ayu: 0, lab: 2, estado: "APROBADA" },
  { codigo: "INGE 1425", nombre: "Optimización", semestre: 5, teo: 4, ayu: 2, lab: 2, estado: "APROBADA" },
  { codigo: "INGE 1428", nombre: "Termofluidos", semestre: 5, teo: 4, ayu: 0, lab: 2, estado: "APROBADA" },
  { codigo: "ICIF E001", nombre: "Estructura de Datos y Algoritmos", semestre: 5, teo: 4, ayu: 0, lab: 2, estado: "APROBADA" },
  { codigo: "ICIF E002", nombre: "Matemáticas Discretas", semestre: 5, teo: 4, ayu: 0, lab: 2, estado: "APROBADA" },
  { codigo: "INGE 1426", nombre: "Taller de Emprendimiento e Innovación I", semestre: 5, teo: 0, ayu: 0, lab: 4, estado: "APROBADA" },
  { codigo: "INGE 1423", nombre: "Inglés III", semestre: 5, teo: 0, ayu: 0, lab: 6, estado: "APROBADA" },

  { codigo: "INGE 1430", nombre: "Economía Financiera", semestre: 6, teo: 6, ayu: 0, lab: 2, estado: "APROBADA" },
  { codigo: "ICIF F001", nombre: "Arquitectura de Computadores", semestre: 6, teo: 4, ayu: 0, lab: 4, estado: "APROBADA" },
  { codigo: "ICIF F002", nombre: "Redes de Computadores", semestre: 6, teo: 4, ayu: 0, lab: 2, estado: "APROBADA" },
  { codigo: "ICIF F003", nombre: "Programación Avanzada", semestre: 6, teo: 0, ayu: 0, lab: 6, estado: "APROBADA" },
  { codigo: "ICIF F004", nombre: "Base de Datos", semestre: 6, teo: 4, ayu: 0, lab: 4, estado: "APROBADA" },
  { codigo: "INGE 1433", nombre: "Taller de Emprendimiento e Innovación II", semestre: 6, teo: 0, ayu: 0, lab: 4, estado: "APROBADA" },
  { codigo: "INGE 1431", nombre: "Inglés Técnico", semestre: 6, teo: 0, ayu: 0, lab: 4, estado: "APROBADA" },

  { codigo: "ICIF G001", nombre: "Práctica Industrial", semestre: 7, tav: true, teo: 0, ayu: 0, lab: 68 },
  { codigo: "ICIF G002", nombre: "Sistemas Operativos", semestre: 7, teo: 2, ayu: 0, lab: 4 },
  { codigo: "ICIF G003", nombre: "Aplicaciones y Tecnologías de la Web", semestre: 7, teo: 0, ayu: 0, lab: 6 },
  { codigo: "ICIF G004", nombre: "Taller de Interfaces y Diseño de Software", semestre: 7, teo: 4, ayu: 0, lab: 2 },
  { codigo: "ELEPICIF01", nombre: "Electivo de Profundización I", semestre: 7, teo: 2, ayu: 0, lab: 2 },
  { codigo: "FILS 0001", nombre: "Antropología", semestre: 7, teo: 4, ayu: 0, lab: 0 },
  { codigo: "ICIF G005", nombre: "Inglés de Especialidad", semestre: 7, teo: 0, ayu: 0, lab: 4 },

  { codigo: "ICIF I001", nombre: "Práctica Profesional", semestre: 8, tav: true, teo: 0, ayu: 0, lab: 68 },
  { codigo: "INGE 2203", nombre: "Formulación y Evaluación de Proyectos", semestre: 8, teo: 4, ayu: 0, lab: 2 },
  { codigo: "ICIF H001", nombre: "Inteligencia Artificial", semestre: 8, teo: 4, ayu: 0, lab: 4 },
  { codigo: "ICIF H002", nombre: "Ing. de Requerimientos y Aseguramiento de Calidad", semestre: 8, teo: 2, ayu: 0, lab: 4 },
  { codigo: "ICIF H003", nombre: "Taller de Ingeniería de Software", semestre: 8, teo: 0, ayu: 0, lab: 6 },
  { codigo: "ELEPICIF02", nombre: "Electivo de Profundización II", semestre: 8, teo: 2, ayu: 0, lab: 2 },
  { codigo: "FILS 0002", nombre: "Ética", semestre: 8, teo: 4, ayu: 0, lab: 0 },

  { codigo: "ICIF I002", nombre: "Gestión de Operaciones TI", semestre: 9, teo: 4, ayu: 0, lab: 0 },
  { codigo: "ICIF I003", nombre: "Taller en Empresa I", semestre: 9, teo: 2, ayu: 0, lab: 2 },
  { codigo: "ICIF I004", nombre: "Minería de Datos y Big Data", semestre: 9, teo: 4, ayu: 0, lab: 6 },
  { codigo: "ICIF I005", nombre: "Gestión de Proyectos", semestre: 9, teo: 0, ayu: 0, lab: 4 },
  { codigo: "ELEFORIN01", nombre: "Electivo de Formación Integral", semestre: 9, teo: 4, ayu: 0, lab: 0 },

  { codigo: "INGE 1434", nombre: "Gestión Estratégica", semestre: 10, teo: 4, ayu: 0, lab: 0 },
  { codigo: "ICIF J002", nombre: "Taller en Empresa II", semestre: 10, teo: 2, ayu: 0, lab: 2 },
  { codigo: "ICIF J003", nombre: "Seguridad Informática", semestre: 10, teo: 2, ayu: 0, lab: 4 },
  { codigo: "ELEPICIF03", nombre: "Electivo de Profundización III", semestre: 10, teo: 4, ayu: 0, lab: 0 },
  { codigo: "ELEPICIF04", nombre: "Electivo de Profundización IV", semestre: 10, teo: 4, ayu: 0, lab: 0 },
];

const PRERREQUISITOS: Record<string, string[]> = {
  "INGE 1405": ["INGE 1438"],
  "INGE 1404": ["INGE 1439"],
  "INGE 2202": ["INGE 1440"],
  "INGE 1408": ["INGE 1405"],
  "INGE 1410": ["INGE 1404", "INGE 1405"],
  "INGE 1413": ["INGE 1406"],
  "INGE 1412": ["INGE 1440"],
  "INGE 1414": ["INGE 1404", "INGE 1405"],
  "INGE 1415": ["INGE 1410"],
  "INGE 1418": ["INGE 1405"],
  "INGE 1420": ["INGE 1413"],
  "INGE 1416": ["INGE 1409"],
  "INGE 1421": ["INGE 1418"],
  "INGE 1425": ["INGE 1404"],
  "INGE 1428": ["INGE 1410", "INGE 1408"],
  "ICIF E001": ["ICIF C001"],
  "ICIF E002": ["INGE 1404", "INGE 1408"],
  "INGE 1426": ["INGE 1412", "INGE 1420"],
  "INGE 1423": ["INGE 1416"],
  "ICIF F003": ["ICIF C001"],
  "ICIF F004": ["ICIF E001"],
  "INGE 1433": ["INGE 1426"],
  "INGE 1431": ["INGE 1423"],
  "ICIF G001": ["INGE 1420", "ICIF E001", "INGE 1426"],
  "ICIF G002": ["ICIF F001", "ICIF F002"],
  "ICIF G003": ["ICIF F003"],
  "ICIF G004": ["ICIF F003"],
  "ELEPICIF01": ["INGE 1414", "INGE 1426"],
  "ICIF G005": ["INGE 1423"],
  "INGE 2203": ["INGE 1430"],
  "ICIF H001": ["ICIF F003"],
  "ICIF H002": ["ICIF G003"],
  "ICIF H003": ["ICIF G003", "ICIF G004"],
  "ELEPICIF02": ["INGE 1414", "INGE 1426"],
  "FILS 0002": ["FILS 0001"],
  "ICIF I001": ["ICIF G001", "ICIF G002", "ICIF G003"],
  "ICIF I002": ["ICIF H003"],
  "ICIF I003": ["INGE 2203", "ICIF H002"],
  "ICIF I004": ["INGE 1421", "ICIF E002", "ICIF F003"],
  "ICIF I005": ["INGE 2203"],
  "ELEFORIN01": ["FILS 0002"],
  "INGE 1434": ["ICIF I003"],
  "ICIF J002": ["ICIF I003", "ICIF I004"],
  "ICIF J003": ["ICIF G002"],
  "ELEPICIF03": ["INGE 2203"],
  "ELEPICIF04": ["INGE 2203"],
};

const CORREQUISITOS: [string, string][] = [
  ["DQUI 1033", "DQUI 1012"],
  ["INGE 1410", "INGE 1411"],
  ["INGE 1415", "INGE 1417"],
];

async function main() {
  const existentes = await prisma.asignatura.count();
  if (existentes > 0) {
    console.log(`Seed omitido: la base ya tiene ${existentes} asignaturas.`);
    return;
  }

  const ids = new Map<string, number>();
  for (const a of ASIGNATURAS) {
    const creada = await prisma.asignatura.create({
      data: {
        codigo: a.codigo,
        nombre: a.nombre,
        semestre: a.semestre,
        tav: a.tav ?? false,
        horasTeo: a.teo,
        horasAyu: a.ayu,
        horasLab: a.lab,
        estado: a.estado ?? "PENDIENTE",
      },
    });
    ids.set(a.codigo, creada.id);
  }

  const idDe = (codigo: string) => {
    const id = ids.get(codigo);
    if (!id) throw new Error(`Código desconocido en el seed: ${codigo}`);
    return id;
  };

  for (const [codigo, requisitos] of Object.entries(PRERREQUISITOS)) {
    for (const req of requisitos) {
      await prisma.prerequisito.create({
        data: {
          asignaturaId: idDe(codigo),
          requisitoId: idDe(req),
          tipo: TIPO_PRERREQUISITO,
        },
      });
    }
  }

  for (const [a, b] of CORREQUISITOS) {
    await prisma.prerequisito.create({
      data: { asignaturaId: idDe(a), requisitoId: idDe(b), tipo: TIPO_CORREQUISITO },
    });
  }

  console.log(
    `Seed completo: ${ASIGNATURAS.length} asignaturas, ${Object.values(PRERREQUISITOS).flat().length} prerrequisitos, ${CORREQUISITOS.length} correquisitos.`,
  );
}

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./data/app.db",
});
const prisma = new PrismaClient({ adapter });

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
