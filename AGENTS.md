<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Instrucciones del proyecto

## Stack y arquitectura

- **Next.js 16** (App Router + Turbopack, todas las rutas con datos son dinámicas) + TypeScript + Tailwind CSS v4.
- **Base de datos**: SQLite local (`data/app.db`) con **Prisma ORM 7** y driver adapter `@prisma/adapter-better-sqlite3`.
- **Archivos subidos**: carpeta local `data/archivos/<asignaturaId>/` (nunca se commitea).
- **Visores cliente**: `pdfjs-dist` (PDF), `docx-preview` (DOCX), `pptx-preview` (PPTX), `react-markdown` (MD/TXT).
- Rutas: `/` resumen, `/malla` y `/malla/[id]`, `/biblioteca` y `/biblioteca/[id]`, `/calendario`, API en `/api/archivos`.

## Comandos verificados

- Instalar: `npm install`
- Desarrollo: `npm run dev` (http://localhost:3000)
- Cliente Prisma: `npx prisma generate` (requerido tras clonar; salida en `src/generated/`)
- Migraciones: `npm run db:migrate` (crea/aplica `prisma/migrations`)
- Semilla de la malla: `npm run db:seed`
- Lint: `npm run lint`
- Typecheck: `npm run typecheck`
- Tests: `npm test`
- Build: `npm run build`

## Convenciones

- Estados de asignatura: `PENDIENTE | CURSANDO | APROBADA | REPROBADA` (strings; SQLite no soporta enums de Prisma). Definidos en `src/lib/constantes.ts`.
- Notas: escala 1,0–7,0 con aprobación en 4,0. Promedio: ponderado por peso solo si TODAS las pruebas con nota tienen peso; si no, simple.
- Mutaciones: Server Actions en `src/app/actions/` y `src/app/biblioteca/actions.ts`, con `revalidatePath` tras cada cambio.
- Archivos binarios: subida y servido SOLO por Route Handlers (`src/app/api/archivos/`), siempre por ID de base de datos, jamás por rutas del cliente.
- El cliente de Prisma se importa desde `@/generated/prisma/client` (carpeta gitignored, se regenera con `npx prisma generate`).
- Configuración de Prisma CLI en `prisma7.config.ts` (nombre requerido por Prisma 7.10+).

## Seguridad y verificación

- `src/proxy.ts` bloquea hosts que no sean `localhost`/`127.0.0.1` (o los de `HOSTS_PERMITIDOS`) y aplica CSP con nonce + `nosniff`; toda respuesta pasa por ahí.
- La subida valida extensión (lista en `src/lib/constantes.ts`), tamaño (máx. 200 MB, rechazado temprano por `content-length`), origen y nombre seguro (`src/lib/validadores.ts`).
- Nombres en disco generados por el servidor (UUID); el nombre original solo se guarda en la BD. CSV se sirve siempre como attachment.
- No commitear `data/`, `.env`, `Malla curricular/` (contiene RUT de profesores) ni el archivo de la guía personal.
- Después de cambiar código: `npm run lint`, `npm run typecheck`, `npm test` y `npm run build`.
