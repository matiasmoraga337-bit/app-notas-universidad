"use client";

import { useEffect, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function MdVisor({ url }: { url: string }) {
  const [texto, setTexto] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelado = false;

    fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error("respuesta no ok");
        return r.text();
      })
      .then((t) => {
        if (!cancelado) setTexto(t);
      })
      .catch(() => {
        if (!cancelado) setError(true);
      });

    return () => {
      cancelado = true;
    };
  }, [url]);

  if (error) {
    return (
      <p className="rounded-xl border border-zinc-200 bg-white p-6 text-center text-sm text-red-600">
        No se pudo cargar el archivo de texto.
      </p>
    );
  }

  if (texto === null) {
    return (
      <p className="rounded-xl border border-zinc-200 bg-white p-6 py-16 text-center text-sm text-zinc-400">
        Cargando...
      </p>
    );
  }

  return (
    <div className="overflow-auto rounded-xl border border-zinc-200 bg-zinc-50 p-4">
      <article className="prose prose-zinc mx-auto max-w-3xl bg-white p-8 shadow-sm prose-headings:mb-2 prose-p:my-2">
        <Markdown remarkPlugins={[remarkGfm]}>{texto}</Markdown>
      </article>
    </div>
  );
}
