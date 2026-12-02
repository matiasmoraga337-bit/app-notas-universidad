"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", etiqueta: "Inicio" },
  { href: "/malla", etiqueta: "Malla" },
  { href: "/biblioteca", etiqueta: "Biblioteca" },
  { href: "/calendario", etiqueta: "Calendario" },
];

export function Navegacion() {
  const ruta = usePathname();

  return (
    <nav className="flex items-center gap-1">
      {LINKS.map((link) => {
        const activo =
          link.href === "/" ? ruta === "/" : ruta.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              activo
                ? "bg-emerald-600 text-white"
                : "text-zinc-600 hover:bg-zinc-100"
            }`}
          >
            {link.etiqueta}
          </Link>
        );
      })}
    </nav>
  );
}
