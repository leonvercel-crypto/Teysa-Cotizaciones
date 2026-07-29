import ExcelJS from "exceljs";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { labelTipoMaterial } from "@/lib/materiales";
import { labelTipoPrecio } from "@/lib/tipos-precio";

type Cotizacion = {
  proveedor: string;
  precio: { toString(): string } | number | string;
  tipoPrecio: string;
  notas: string | null;
  justificacionCambio: string | null;
  fechaRegistro: Date;
};

type Diseno = {
  numeroParte: string;
  descripcion: string;
  tipoMaterial: string;
  material: string;
  materialOpcional: string | null;
  medidas: string;
  fechaRegistro: Date;
  cotizaciones: Cotizacion[];
};

type ProyectoExcel = {
  cliente: string;
  nombre: string;
  fechaRegistro: Date;
  disenos: Diseno[];
};

function money(value: { toString(): string } | number | string) {
  return Number(value);
}

function fecha(value: Date) {
  return format(value, "dd/MM/yyyy", { locale: es });
}

function safeFilename(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9-_]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 60);
}

export async function buildProyectoExcel(proyecto: ProyectoExcel) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Teysa Cotizaciones";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Proyecto", {
    views: [{ state: "frozen", ySplit: 5 }],
  });

  const accent = "0F6B5C";
  const headerBg = "1C2430";
  const softBg = "F3F1EC";

  sheet.mergeCells("A1:W1");
  sheet.getCell("A1").value = "TEYSA COTIZACIONES";
  sheet.getCell("A1").font = { bold: true, size: 16, color: { argb: `FF${accent}` } };
  sheet.getCell("A1").alignment = { vertical: "middle" };

  sheet.mergeCells("A2:W2");
  sheet.getCell("A2").value = `Proyecto: ${proyecto.nombre}`;
  sheet.getCell("A2").font = { bold: true, size: 12 };

  sheet.mergeCells("A3:W3");
  sheet.getCell("A3").value = `Cliente: ${proyecto.cliente}    ·    Fecha de registro: ${fecha(proyecto.fechaRegistro)}    ·    Diseños: ${proyecto.disenos.length}`;
  sheet.getCell("A3").font = { size: 10, color: { argb: "FF667085" } };

  sheet.mergeCells("A4:W4");
  sheet.getCell("A4").value = `Exportado: ${fecha(new Date())}`;
  sheet.getCell("A4").font = { size: 9, color: { argb: "FF667085" } };

  const headers = [
    "N.º parte",
    "Descripción",
    "Tipo material",
    "Material",
    "Material opcional",
    "Medidas",
    "Fecha diseño",
    "Proveedor 1",
    "Precio 1",
    "Tipo precio 1",
    "Notas 1",
    "Fecha cotiz. 1",
    "Proveedor 2",
    "Precio 2",
    "Tipo precio 2",
    "Notas 2",
    "Fecha cotiz. 2",
    "Proveedor 3",
    "Precio 3",
    "Tipo precio 3",
    "Notas 3",
    "Fecha cotiz. 3",
    "Justificación de cambio",
  ];

  const headerRow = sheet.getRow(6);
  headers.forEach((title, index) => {
    const cell = headerRow.getCell(index + 1);
    cell.value = title;
    cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 10 };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: `FF${headerBg}` },
    };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = {
      top: { style: "thin", color: { argb: "FFD9D5CC" } },
      left: { style: "thin", color: { argb: "FFD9D5CC" } },
      bottom: { style: "thin", color: { argb: "FFD9D5CC" } },
      right: { style: "thin", color: { argb: "FFD9D5CC" } },
    };
  });
  headerRow.height = 28;

  proyecto.disenos.forEach((d, rowIndex) => {
    const cotizaciones = [...d.cotizaciones]
      .sort((a, b) => b.fechaRegistro.getTime() - a.fechaRegistro.getTime())
      .slice(0, 3);

    const values: Array<string | number | null> = [
      d.numeroParte,
      d.descripcion,
      labelTipoMaterial(d.tipoMaterial),
      d.material,
      d.materialOpcional ?? "",
      d.medidas,
      fecha(d.fechaRegistro),
    ];

    for (let i = 0; i < 3; i++) {
      const c = cotizaciones[i];
      if (c) {
        values.push(
          c.proveedor,
          money(c.precio),
          labelTipoPrecio(c.tipoPrecio),
          c.notas ?? "",
          fecha(c.fechaRegistro)
        );
      } else {
        values.push("", null, "", "", "");
      }
    }

    values.push(
      cotizaciones.find((c) => c.justificacionCambio)?.justificacionCambio ?? ""
    );

    const excelRow = sheet.addRow(values);
    excelRow.height = 22;
    excelRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      cell.alignment = {
        vertical: "middle",
        wrapText: true,
        horizontal: colNumber === 9 || colNumber === 14 || colNumber === 19 ? "right" : "left",
      };
      cell.border = {
        top: { style: "thin", color: { argb: "FFE8E4DB" } },
        left: { style: "thin", color: { argb: "FFE8E4DB" } },
        bottom: { style: "thin", color: { argb: "FFE8E4DB" } },
        right: { style: "thin", color: { argb: "FFE8E4DB" } },
      };
      if (rowIndex % 2 === 1) {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: `FF${softBg}` },
        };
      }
      if (colNumber === 9 || colNumber === 14 || colNumber === 19) {
        cell.numFmt = '"$"#,##0.00';
      }
    });
  });

  const widths = [
    14, 28, 18, 18, 18, 22, 14, 18, 12, 14, 22, 14, 18, 12, 14, 22, 14, 18, 12, 14,
    22, 14, 28,
  ];
  widths.forEach((w, i) => {
    sheet.getColumn(i + 1).width = w;
  });

  if (proyecto.disenos.length === 0) {
    sheet.addRow(["Sin diseños registrados"]);
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const filename = `Teysa_${safeFilename(proyecto.cliente)}_${safeFilename(proyecto.nombre)}.xlsx`;

  return {
    buffer: Buffer.from(buffer),
    filename,
  };
}
