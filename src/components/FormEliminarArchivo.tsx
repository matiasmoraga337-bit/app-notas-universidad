"use client";

import { eliminarArchivo } from "@/app/biblioteca/actions";

export function FormEliminarArchivo({
  id,
  desdeVisor = false,
  claseBoton,
  children,
}: {
  id: number;
  desdeVisor?: boolean;
  claseBoton: string;
  children: React.ReactNode;
}) {
  return (
    <form
      action={eliminarArchivo}
      onSubmit={(e) => {
        if (
          !window.confirm(
            "¿Eliminar este archivo? También se borra del disco y no se puede recuperar.",
          )
        ) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      {desdeVisor && <input type="hidden" name="desdeVisor" value="1" />}
      <button type="submit" className={claseBoton}>
        {children}
      </button>
    </form>
  );
}
