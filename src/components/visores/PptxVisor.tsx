"use client";

import { useEffect, useRef, useState } from "react";

export function PptxVisor({ url }: { url: string }) {
  const contenedorRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelado = false;

    (async () => {
      try {
        const respuesta = await fetch(url);
        if (!respuesta.ok) throw new Error("respuesta no ok");
        const [buffer, { init }] = await Promise.all([
          respuesta.arrayBuffer(),
          import("pptx-preview"),
        ]);
        if (cancelado || !contenedorRef.current) return;
        contenedorRef.current.replaceChildren();
        const visor = init(contenedorRef.current, { width: 960, height: 540 });
        visor.preview(buffer);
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
        No se pudo mostrar la presentación (es habitual en PPT con diseños
        complejos). Descárgala y ábrela con PowerPoint.
      </p>
    );
  }

  return (
    <div className="overflow-auto rounded-xl border border-zinc-200 bg-zinc-50 p-4">
      <div
        ref={contenedorRef}
        className="mx-auto flex min-h-[300px] w-fit items-center justify-center"
      >
        <p className="py-16 text-center text-sm text-zinc-400">
          Cargando presentación...
        </p>
      </div>
    </div>
  );
}
