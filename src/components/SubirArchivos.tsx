"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Estado = "listo" | "subiendo" | "exito" | "error";

export function SubirArchivos({ asignaturaId }: { asignaturaId: number }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [estado, setEstado] = useState<Estado>("listo");
  const [mensaje, setMensaje] = useState("");
  const [arrastrando, setArrastrando] = useState(false);

  async function subir(archivos: FileList | File[]) {
    const lista = Array.from(archivos);
    if (lista.length === 0 || estado === "subiendo") return;

    setEstado("subiendo");
    setMensaje(
      `Subiendo ${lista.length} archivo${lista.length > 1 ? "s" : ""}...`,
    );

    const errores: string[] = [];
    for (const archivo of lista) {
      const datos = new FormData();
      datos.set("archivo", archivo);
      datos.set("asignaturaId", String(asignaturaId));

      try {
        const res = await fetch("/api/archivos", {
          method: "POST",
          body: datos,
        });
        if (!res.ok) {
          const cuerpo = (await res.json().catch(() => ({}))) as {
            error?: string;
          };
          errores.push(
            `${archivo.name}: ${cuerpo.error ?? `error ${res.status}`}`,
          );
        }
      } catch {
        errores.push(`${archivo.name}: falló la conexión`);
      }
    }

    if (errores.length > 0) {
      setEstado("error");
      setMensaje(errores.join(" · "));
    } else {
      setEstado("exito");
      setMensaje(
        `${lista.length} archivo${lista.length > 1 ? "s" : ""} subido${lista.length > 1 ? "s" : ""} correctamente.`,
      );
    }

    router.refresh();
  }

  return (
    <div className="flex flex-col gap-2">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setArrastrando(true);
        }}
        onDragLeave={() => setArrastrando(false)}
        onDrop={(e) => {
          e.preventDefault();
          setArrastrando(false);
          subir(e.dataTransfer.files);
        }}
        className={`cursor-pointer rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
          estado === "subiendo"
            ? "pointer-events-none opacity-60"
            : arrastrando
              ? "border-emerald-500 bg-emerald-50"
              : "border-zinc-300 bg-white hover:border-emerald-400"
        }`}
      >
        <p className="text-sm font-medium text-zinc-700">
          Arrastra archivos aquí o haz clic para elegir
        </p>
        <p className="mt-1 text-xs text-zinc-400">
          PDF · Word · PowerPoint · Markdown · Excel · imágenes · ZIP (máx. 200 MB)
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          accept=".pdf,.docx,.doc,.pptx,.ppt,.md,.txt,.xlsx,.xls,.csv,.png,.jpg,.jpeg,.gif,.webp,.zip"
          onChange={(e) => {
            if (e.target.files) subir(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {estado === "subiendo" && (
        <p className="text-sm text-zinc-500">{mensaje}</p>
      )}
      {estado === "exito" && mensaje && (
        <p className="text-sm text-emerald-600">{mensaje}</p>
      )}
      {estado === "error" && (
        <p className="text-sm text-red-600">{mensaje}</p>
      )}
    </div>
  );
}
