-- CreateTable
CREATE TABLE "Asignatura" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "codigo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "semestre" INTEGER NOT NULL,
    "tav" BOOLEAN NOT NULL DEFAULT false,
    "horasTeo" INTEGER NOT NULL DEFAULT 0,
    "horasAyu" INTEGER NOT NULL DEFAULT 0,
    "horasLab" INTEGER NOT NULL DEFAULT 0,
    "estado" TEXT NOT NULL DEFAULT 'PENDIENTE',
    "profesor" TEXT
);

-- CreateTable
CREATE TABLE "Prerequisito" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "asignaturaId" INTEGER NOT NULL,
    "requisitoId" INTEGER NOT NULL,
    "tipo" TEXT NOT NULL DEFAULT 'PRERREQUISITO',
    CONSTRAINT "Prerequisito_asignaturaId_fkey" FOREIGN KEY ("asignaturaId") REFERENCES "Asignatura" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Prerequisito_requisitoId_fkey" FOREIGN KEY ("requisitoId") REFERENCES "Asignatura" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Archivo" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombreOriginal" TEXT NOT NULL,
    "nombreDisco" TEXT NOT NULL,
    "extension" TEXT NOT NULL,
    "tamanoBytes" INTEGER NOT NULL,
    "etiqueta" TEXT,
    "asignaturaId" INTEGER NOT NULL,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Archivo_asignaturaId_fkey" FOREIGN KEY ("asignaturaId") REFERENCES "Asignatura" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Prueba" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "titulo" TEXT NOT NULL,
    "tipo" TEXT NOT NULL DEFAULT 'CONTROL',
    "fecha" DATETIME NOT NULL,
    "nota" REAL,
    "peso" REAL,
    "asignaturaId" INTEGER NOT NULL,
    CONSTRAINT "Prueba_asignaturaId_fkey" FOREIGN KEY ("asignaturaId") REFERENCES "Asignatura" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Asignatura_codigo_key" ON "Asignatura"("codigo");

-- CreateIndex
CREATE INDEX "Asignatura_semestre_idx" ON "Asignatura"("semestre");

-- CreateIndex
CREATE UNIQUE INDEX "Prerequisito_asignaturaId_requisitoId_key" ON "Prerequisito"("asignaturaId", "requisitoId");

-- CreateIndex
CREATE INDEX "Archivo_asignaturaId_idx" ON "Archivo"("asignaturaId");

-- CreateIndex
CREATE INDEX "Prueba_asignaturaId_idx" ON "Prueba"("asignaturaId");

-- CreateIndex
CREATE INDEX "Prueba_fecha_idx" ON "Prueba"("fecha");
