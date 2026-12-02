"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  esTipoPruebaValido,
  parseFecha,
  parseNota,
  parsePeso,
} from "@/lib/validadores";

async function revalidarTodo(asignaturaId: number) {
  revalidatePath("/");
  revalidatePath("/malla");
  revalidatePath("/calendario");
  revalidatePath(`/malla/${asignaturaId}`);
}

export async function crearPrueba(formData: FormData) {
  const asignaturaId = Number(formData.get("asignaturaId"));
  const titulo = String(formData.get("titulo") ?? "").trim();
  const tipo = formData.get("tipo");
  const fecha = parseFecha(formData.get("fecha"));
  const peso = parsePeso(formData.get("peso"));

  if (
    !Number.isInteger(asignaturaId) ||
    asignaturaId <= 0 ||
    titulo.length === 0 ||
    titulo.length > 120 ||
    !esTipoPruebaValido(tipo) ||
    fecha === null ||
    peso === undefined
  ) {
    return;
  }

  await prisma.prueba.create({
    data: {
      asignaturaId,
      titulo,
      tipo: String(tipo),
      fecha,
      peso,
    },
  });

  await revalidarTodo(asignaturaId);
}

export async function guardarNota(formData: FormData) {
  const id = Number(formData.get("id"));
  const nota = parseNota(formData.get("nota"));
  if (!Number.isInteger(id) || id <= 0 || nota === undefined) return;

  const prueba = await prisma.prueba.findUnique({
    where: { id },
    select: { asignaturaId: true },
  });
  if (!prueba) return;

  await prisma.prueba.update({ where: { id }, data: { nota } });
  await revalidarTodo(prueba.asignaturaId);
}

export async function eliminarPrueba(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return;

  const prueba = await prisma.prueba.findUnique({ where: { id } });
  if (!prueba) return;

  await prisma.prueba.delete({ where: { id } });
  await revalidarTodo(prueba.asignaturaId);
}
