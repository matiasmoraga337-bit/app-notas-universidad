"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";

type EstadoVisor = "cargando" | "listo" | "error";

type TareaPdf = {
  promise: Promise<PDFDocumentProxy>;
  destroy: () => Promise<void>;
};

export function PdfVisor({ url }: { url: string }) {
  const contenedorRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const docRef = useRef<PDFDocumentProxy | null>(null);
  const tareaRef = useRef<TareaPdf | null>(null);
  const renderTaskRef = useRef<{ cancel: () => void } | null>(null);
  const [estado, setEstado] = useState<EstadoVisor>("cargando");
  const [paginas, setPaginas] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [ancho, setAncho] = useState(0);

  useEffect(() => {
    const el = contenedorRef.current;
    if (!el) return;
    const observador = new ResizeObserver(() => setAncho(el.clientWidth));
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  useEffect(() => {
    let cancelado = false;

    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const tarea = pdfjs.getDocument({ url });
        tareaRef.current = tarea;
        const documento = await tarea.promise;
        if (cancelado) {
          await tarea.destroy();
          return;
        }
        docRef.current = documento;
        setPaginas(documento.numPages);
        setEstado("listo");
      } catch {
        if (!cancelado) setEstado("error");
      }
    })();

    return () => {
      cancelado = true;
      docRef.current = null;
      tareaRef.current?.destroy();
      tareaRef.current = null;
      setPaginas(0);
      setPagina(1);
    };
  }, [url]);

  useEffect(() => {
    (async () => {
      const canvas = canvasRef.current;
      const documento = docRef.current;
      if (!canvas || !documento || paginas === 0) return;

      try {
        const page = await documento.getPage(pagina);
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const base = page.getViewport({ scale: 1 });
        const escala = ancho > 0 ? ancho / base.width : 1;
        const viewport = page.getViewport({ scale: escala });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        canvas.style.width = "100%";
        const tarea = page.render({ canvas, viewport });
        renderTaskRef.current = tarea;
        await tarea.promise;
      } catch (error) {
        const nombre = (error as { name?: string })?.name;
        if (nombre !== "RenderingCancelledException") setEstado("error");
      }
    })();

    return () => {
      renderTaskRef.current?.cancel();
      renderTaskRef.current = null;
    };
  }, [pagina, paginas, ancho, estado]);

  if (estado === "error") {
    return (
      <p className="rounded-xl border border-zinc-200 bg-white p-6 text-center text-sm text-red-600">
        No se pudo mostrar el PDF. Usa el botón de descarga para abrirlo con tu
        lector instalado.
      </p>
    );
  }

  return (
    <div ref={contenedorRef} className="flex flex-col gap-3">
      <div className="overflow-auto rounded-xl border border-zinc-200 bg-zinc-50 p-4">
        {estado === "cargando" ? (
          <p className="py-16 text-center text-sm text-zinc-400">
            Cargando PDF...
          </p>
        ) : (
          <canvas ref={canvasRef} className="mx-auto block bg-white shadow-sm" />
        )}
      </div>
      {paginas > 0 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          <button
            type="button"
            disabled={pagina <= 1}
            onClick={() => setPagina((p) => Math.max(1, p - 1))}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 font-medium text-zinc-700 disabled:opacity-40"
          >
            ← Anterior
          </button>
          <span className="tabular-nums text-zinc-500">
            Página {pagina} de {paginas}
          </span>
          <button
            type="button"
            disabled={pagina >= paginas}
            onClick={() => setPagina((p) => Math.min(paginas, p + 1))}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 font-medium text-zinc-700 disabled:opacity-40"
          >
            Siguiente →
          </button>
        </div>
      )}
    </div>
  );
}
