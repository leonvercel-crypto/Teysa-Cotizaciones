export type TipoPrecioId =
  | "POR_KILO"
  | "POR_PIEZA"
  | "POR_METRO"
  | "POR_TONELADA"
  | "GLOBAL";

export const TIPOS_PRECIO: Array<{ id: TipoPrecioId; label: string }> = [
  { id: "POR_KILO", label: "Por kilo" },
  { id: "POR_PIEZA", label: "Por pieza" },
  { id: "POR_METRO", label: "Por metro" },
  { id: "POR_TONELADA", label: "Por tonelada" },
  { id: "GLOBAL", label: "Precio global / lote" },
];

export function labelTipoPrecio(id: string): string {
  return TIPOS_PRECIO.find((t) => t.id === id)?.label ?? id;
}
