"use client";

import { useEffect, useRef, useState } from "react";

export function DocxVisor({ url }: { url: string }) {
  const contenedorRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelado = false;

    (async () => {
      try {
        const respuesta = await fetch(url);
        if (!respuesta.ok) throw new Error("respuesta no ok");
        const buffer = await respuesta.arrayBuffer();
        const { renderAsync } = await import("docx-preview");
        if (cancelado || !contenedorRef.current) return;
        contenedorRef.current.replaceChildren();
        await renderAsync(buffer, contenedorRef.current, undefined, {
          inWrapper: false,
          ignoreWidth: false,
        });
      } catch {
        if (!cancelado) setError(true);
      }
    })();

    return () => {
      cancelado = true;
    };
  }, [url]);

  if (error) {
    return (
      <p className="rounded-xl border border-zinc-200 bg-white p-6 text-center text-sm text-red-600">
        No se pudo mostrar el documento Word. Usa el botón de descarga para
        abrirlo con tu aplicación instalada.
      </p>
    );
  }

  return (
    <div className="overflow-auto rounded-xl border border-zinc-200 bg-zinc-50 p-4">
      <div
        ref={contenedorRef}
        className="mx-auto min-h-[300px] max-w-[816px] bg-white p-8 shadow-sm [&_.docx-wrapper]:bg-transparent"
      >
        <p className="py-16 text-center text-sm text-zinc-400">
          Cargando documento...
        </p>
      </div>
    </div>
  );
}
