# App de notas — ICIF · USS

App web **local** para organizar tu vida universitaria: biblioteca de archivos
por semestre y asignatura, calendario de pruebas, malla curricular con estados
de color y registro de calificaciones (escala chilena 1,0–7,0).

Pensada para Ingeniería Civil Informática (USS, Malla 2019, D.R. N°105-2019),
ya cargada con los 63 ramos y sus prerrequisitos; los semestres 1–6 vienen
marcados como **aprobados** y el resto como **pendientes** (ajustables desde la
interfaz).

## Requisitos

- Node.js 20+ (probado con Node 24)
- npm

## Características

- **Malla curricular** (`/malla`): grilla por semestre con colores — verde
  (aprobada), amarillo (cursando), gris (pendiente), rojo (reprobada) —,
  prerrequisitos/correquisitos por ramo y promedio de notas visible.
- **Detalle de asignatura** (`/malla/[id]`): cambiar estado, ver requisitos,
  agregar pruebas con peso %, registrar notas y ver el promedio (ponderado si
  todas las pruebas tienen peso).
- **Biblioteca** (`/biblioteca`): subir archivos por drag & drop (PDF, DOCX,
  PPTX, MD, TXT, XLSX, CSV, imágenes, ZIP; máx. 200 MB) con visor integrado y
  botón «Descargar / abrir nativo» como respaldo.
- **Calendario** (`/calendario`): vista mensual con pruebas por tipo
  (control, prueba, examen, entrega) y registro de notas desde la propia
  agenda.

## Instalación

```powershell
npm install
npx prisma generate        # genera el cliente de Prisma en src/generated
npm run db:migrate          # crea data/app.db con el esquema
npm run db:seed             # carga la malla completa (63 ramos + prerrequisitos)
npm run dev                 # abre http://localhost:3000
```

## Comandos

| Comando             | Qué hace                                   |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Servidor de desarrollo                     |
| `npm run build`     | Build de producción                        |
| `npm run start`     | Ejecuta el build                           |
| `npm run lint`      | ESLint                                     |
| `npm run typecheck` | TypeScript sin emitir                      |
| `npm test`          | Tests (Vitest) de notas y validadores      |
| `npm run db:seed`   | Carga la malla (solo si la BD está vacía)  |
| `npm run db:migrate`| Aplica/cree migraciones                    |

## Dónde viven tus datos

Todo es local y privado de tu computador (no se sube a ningún servicio):

- `data/app.db` — asignaturas, estados, pruebas y notas (SQLite).
- `data/archivos/<asignatura>/` — los archivos subidos, con su nombre original
  intacto.

Haz respaldo copiando la carpeta `data/` completa.

## Estructura

```
src/
  app/
    page.tsx                 # resumen: avance, próximas pruebas, ramos en curso
    malla/                   # malla curricular y detalle por asignatura
    biblioteca/              # explorador y visor de archivos
    calendario/              # agenda mensual
    api/archivos/            # subida (POST) y servido (GET) por ID
    actions/                 # server actions (asignaturas, pruebas)
  components/                # navegación, subida, visores por formato
  lib/                       # prisma, notas, validadores, formato, constantes
prisma/                      # schema, migraciones y seed de la malla
data/                        # base de datos y archivos (gitignored)
```

## Notas técnicas

- **Seguridad local**: un `proxy.ts` (middleware) bloquea cualquier request cuyo
  host no sea `localhost`/`127.0.0.1` (evita peticiones cross-origin desde otras
  webs hacia tu app y DNS rebinding) y aplica una CSP estricta con nonce por
  request, que neutraliza scripts inyectados dentro de archivos PPTX de
  terceros. Si algún día quieres abrir la app desde otro dispositivo de tu red,
  define `HOSTS_PERMITIDOS=192.168.x.x` en `.env`.
- **Prisma 7** con `@prisma/adapter-better-sqlite3` (sin binarios de engine);
  la config del CLI vive en `prisma7.config.ts` y el cliente se genera en
  `src/generated/` (gitignored → corre `npx prisma generate` tras clonar).
- Los archivos se sirven únicamente por ID desde `/api/archivos/[id]`; el
  nombre en disco lo genera el servidor (UUID), por lo que no hay riesgo de
  path traversal. Los CSV se sirven siempre como descarga para evitar
  formula injection en Excel.
- La vista previa de PPTX usa `pptx-preview`: cubre texto, tablas, formas e
  imágenes; presentaciones muy complejas pueden verse imperfectas — para esos
  casos está el botón de descarga.
- El PDF usa `pdfjs-dist` con worker propio (`public/pdf.worker.min.mjs`);
  se recopia automáticamente tras cada `npm install` (script `postinstall`).
