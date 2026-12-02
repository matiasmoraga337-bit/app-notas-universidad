"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { esEstadoValido } from "@/lib/validadores";

export async function cambiarEstado(formData: FormData) {
  const id = Number(formData.get("id"));
  const estado = formData.get("estado");
  if (!Number.isInteger(id) || id <= 0 || !esEstadoValido(estado)) return;

  const asignatura = await prisma.asignatura.findUnique({ where: { id } });
  if (!asignatura) return;

  await prisma.asignatura.update({
    where: { id },
    data: { estado: String(estado) },
  });

  revalidatePath("/malla");
  revalidatePath("/calendario");
  revalidatePath(`/malla/${id}`);
  revalidatePath("/");
}
