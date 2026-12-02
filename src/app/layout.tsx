import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Navegacion } from "@/components/Navegacion";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "App de notas · ICIF USS",
  description:
    "App local para organizar apuntes y archivos por semestre, calendario de pruebas, malla curricular y calificaciones.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3">
            <Link href="/" className="flex items-center gap-2.5 font-semibold">
              <span className="grid size-8 place-items-center rounded-lg bg-emerald-600 text-sm font-bold text-white">
                N
              </span>
              <span className="text-lg tracking-tight">
                Notas{" "}
                <span className="font-normal text-zinc-400">ICIF · USS</span>
              </span>
            </Link>
            <Navegacion />
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
          {children}
        </main>
        <footer className="border-t border-zinc-200 py-4 text-center text-xs text-zinc-400">
          App local: tus archivos y calificaciones viven solo en tu computador.
        </footer>
      </body>
    </html>
  );
}
