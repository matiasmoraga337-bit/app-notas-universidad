declare module "pptx-preview" {
  export interface PptxPreviewer {
    preview(datos: ArrayBuffer): void;
    destroy?(): void;
  }
  export function init(
    contenedor: HTMLElement,
    opciones?: { width?: number; height?: number },
  ): PptxPreviewer;
}
