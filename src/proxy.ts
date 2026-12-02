import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const HOSTS_LOCALES = new Set(["localhost", "127.0.0.1", "[::1]"]);

function hostPermitido(host: string | null): boolean {
  if (!host) return false;
  const sinPuerto = host.replace(/:\d+$/, "");
  if (HOSTS_LOCALES.has(sinPuerto)) return true;
  const extra = (process.env.HOSTS_PERMITIDOS ?? "")
    .split(",")
    .map((h) => h.trim().replace(/:\d+$/, ""))
    .filter(Boolean);
  return extra.includes(sinPuerto);
}

export function proxy(request: NextRequest) {
  if (!hostPermitido(request.headers.get("host"))) {
    return new NextResponse(
      "Acceso permitido solo desde este computador (localhost).",
      { status: 403 },
    );
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const esDev = process.env.NODE_ENV === "development";
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${esDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    "connect-src 'self'",
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");

  const encabezados = new Headers(request.headers);
  if (!request.nextUrl.pathname.startsWith("/api")) {
    encabezados.set("x-nonce", nonce);
    encabezados.set("Content-Security-Policy", csp);
  }

  const respuesta = NextResponse.next({
    request: { headers: encabezados },
  });
  respuesta.headers.set("Content-Security-Policy", csp);
  respuesta.headers.set("X-Content-Type-Options", "nosniff");
  respuesta.headers.set("Referrer-Policy", "no-referrer");
  respuesta.headers.set("X-Frame-Options", "DENY");
  return respuesta;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|pdf.worker.min.mjs).*)"],
};
