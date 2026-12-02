"use server";

import { unlink } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { RAIZ_ARCHIVOS } from "@/lib/archivos";

export async function eliminarArchivo(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return;

  const registro = await prisma.archivo.findUnique({ where: { id } });
  if (!registro) return;

  await prisma.archivo.delete({ where: { id } });
  await unlink(
    path.join(RAIZ_ARCHIVOS, String(registro.asignaturaId), registro.nombreDisco),
  ).catch(() => undefined);

  revalidatePath("/biblioteca");
  revalidatePath(`/malla/${registro.asignaturaId}`);

  if (String(formData.get("desdeVisor")) === "1") {
    redirect(`/biblioteca?asignatura=${registro.asignaturaId}`);
  }
}

export async function guardarEtiqueta(formData: FormData) {
  const id = Number(formData.get("id"));
  const etiqueta = String(formData.get("etiqueta") ?? "")
    .trim()
    .slice(0, 60);
  if (!Number.isInteger(id) || id <= 0) return;

  const archivo = await prisma.archivo.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!archivo) return;

  await prisma.archivo.update({
    where: { id },
    data: { etiqueta: etiqueta === "" ? null : etiqueta },
  });

  revalidatePath("/biblioteca");
  revalidatePath(`/biblioteca/${id}`);
}
