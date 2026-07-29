export type TipoMaterialId =
  | "PLACA"
  | "PLACA_ROLLO"
  | "SOLERA"
  | "REDONDO"
  | "CUADRADO"
  | "HEXAGONO"
  | "ANGULO_IGUAL"
  | "ANGULO_DESIGUAL"
  | "CANAL_CPS"
  | "VIGA_IPR"
  | "VIGA_IPS"
  | "HSS_CUADRADO"
  | "HSS_RECTANGULAR"
  | "PTR_CUADRADO"
  | "PTR_RECTANGULAR"
  | "TUBO_MECANICO"
  | "TUBO_CEDULA"
  | "POLIN_C"
  | "POLIN_Z"
  | "LAMINA"
  | "OTRO";

export type TipoMaterialInfo = {
  id: TipoMaterialId;
  label: string;
  /** Cómo se identifica / pide en el mercado */
  identificacion: string;
  leyenda: string;
  ejemplo: string;
};

/**
 * Catálogo exacto de perfiles según identificación de mercado.
 * (Sin varilla corrugada.)
 */
export const TIPOS_MATERIAL: TipoMaterialInfo[] = [
  {
    id: "PLACA",
    label: "Placa",
    identificacion: "Espesor × Ancho × Largo",
    leyenda: "Indica espesor × ancho × largo, en ese orden.",
    ejemplo: `1/2" × 4' × 10'`,
  },
  {
    id: "PLACA_ROLLO",
    label: "Placa de rollo",
    identificacion: "Espesor × Ancho × Metros",
    leyenda: "Indica espesor × ancho × metros lineales.",
    ejemplo: `3/16" × 48" × 25 m`,
  },
  {
    id: "SOLERA",
    label: "Solera",
    identificacion: "Ancho × Espesor × Largo",
    leyenda: "Indica ancho × espesor × largo.",
    ejemplo: `2" × 1/4" × 6 m`,
  },
  {
    id: "REDONDO",
    label: "Redondo macizo",
    identificacion: "Diámetro × Largo",
    leyenda: "Indica diámetro (Ø) × largo.",
    ejemplo: `Ø1 1/2" × 6 m`,
  },
  {
    id: "CUADRADO",
    label: "Cuadrado macizo",
    identificacion: "Lado × Largo",
    leyenda: "Indica lado × largo.",
    ejemplo: `1" × 6 m`,
  },
  {
    id: "HEXAGONO",
    label: "Hexagonal",
    identificacion: "Diámetro nominal × Largo",
    leyenda: "Indica diámetro nominal × largo.",
    ejemplo: `1 1/8" × 6 m`,
  },
  {
    id: "ANGULO_IGUAL",
    label: "Ángulo igual",
    identificacion: "Lado × Lado × Espesor",
    leyenda:
      "Indica lado × lado × espesor (lados iguales). Agrega el largo al cotizar.",
    ejemplo: `2" × 2" × 1/4"`,
  },
  {
    id: "ANGULO_DESIGUAL",
    label: "Ángulo desigual",
    identificacion: "Lado A × Lado B × Espesor",
    leyenda:
      "Indica lado A × lado B × espesor. Agrega el largo al cotizar.",
    ejemplo: `4" × 3" × 3/8"`,
  },
  {
    id: "CANAL_CPS",
    label: "Canal CPS",
    identificacion: "Peralte × Peso (kg/m o lb/ft)",
    leyenda:
      "Obligatorio: peralte × peso (kg/m o lb/ft). El segundo número es el peso. Ejemplo: C12 × 20.7. Agrega el largo al cotizar.",
    ejemplo: "C12 × 20.7",
  },
  {
    id: "VIGA_IPR",
    label: "Viga IPR (Wide Flange)",
    identificacion: "Peralte nominal × Peso (lb/ft)",
    leyenda:
      "Obligatorio: peralte nominal × peso en lb/ft. Formato W{peralte} × {peso}. En W12 × 26, el 26 es el peso (lb/ft). Agrega el largo al cotizar.",
    ejemplo: "W12 × 26",
  },
  {
    id: "VIGA_IPS",
    label: "Viga IPS (American Standard)",
    identificacion: "Peralte × Peso (lb/ft)",
    leyenda:
      "Obligatorio: peralte × peso en lb/ft. Formato S{peralte} × {peso}. En S10 × 25, el 25 es el peso (lb/ft). Agrega el largo al cotizar.",
    ejemplo: "S10 × 25",
  },
  {
    id: "HSS_CUADRADO",
    label: "HSS Cuadrado",
    identificacion: "Exterior × Exterior × Espesor",
    leyenda:
      "Indica medida exterior × exterior × espesor de pared. Agrega el largo al cotizar.",
    ejemplo: `6" × 6" × 1/4"`,
  },
  {
    id: "HSS_RECTANGULAR",
    label: "HSS Rectangular",
    identificacion: "Alto × Ancho × Espesor",
    leyenda:
      "Indica alto × ancho × espesor de pared. Agrega el largo al cotizar.",
    ejemplo: `8" × 4" × 1/4"`,
  },
  {
    id: "PTR_CUADRADO",
    label: "PTR Cuadrado",
    identificacion: "Lado × Lado × Calibre o Espesor",
    leyenda:
      "Indica lado × lado × calibre (o espesor). Agrega el largo al cotizar.",
    ejemplo: `2" × 2" Cal.11`,
  },
  {
    id: "PTR_RECTANGULAR",
    label: "PTR Rectangular",
    identificacion: "Alto × Ancho × Calibre o Espesor",
    leyenda:
      "Indica alto × ancho × calibre (o espesor). Agrega el largo al cotizar.",
    ejemplo: `4" × 2" Cal.11`,
  },
  {
    id: "TUBO_MECANICO",
    label: "Tubo mecánico",
    identificacion: "Diámetro exterior × Espesor",
    leyenda:
      "Indica diámetro exterior × espesor de pared. Agrega el largo al cotizar.",
    ejemplo: `2" × 0.120"`,
  },
  {
    id: "TUBO_CEDULA",
    label: "Tubo cédula",
    identificacion: "Diámetro nominal × Cédula",
    leyenda:
      "Indica diámetro nominal × cédula (SCH). Agrega el largo al cotizar.",
    ejemplo: `2" SCH40`,
  },
  {
    id: "POLIN_C",
    label: "Polín C",
    identificacion: "Peralte × Patín × Calibre",
    leyenda:
      "Indica peralte × patín × calibre. Agrega el largo al cotizar.",
    ejemplo: `C8 × 2.5" Cal.12`,
  },
  {
    id: "POLIN_Z",
    label: "Polín Z",
    identificacion: "Peralte × Patín × Calibre",
    leyenda:
      "Indica peralte × patín × calibre. Agrega el largo al cotizar.",
    ejemplo: `Z8 × 2.5" Cal.12`,
  },
  {
    id: "LAMINA",
    label: "Lámina",
    identificacion: "Calibre o Espesor × Ancho × Largo",
    leyenda: "Indica calibre (o espesor) × ancho × largo.",
    ejemplo: `Cal.10 4'×10'`,
  },
  {
    id: "OTRO",
    label: "Otro",
    identificacion: "Según especificación del proveedor",
    leyenda:
      "Describe las medidas como las pide el proveedor: dimensiones, calibre, peso y largo.",
    ejemplo: "Según especificación",
  },
];

export function getTipoMaterial(id: string): TipoMaterialInfo | undefined {
  return TIPOS_MATERIAL.find((t) => t.id === id);
}

export function labelTipoMaterial(id: string): string {
  return getTipoMaterial(id)?.label ?? id;
}
