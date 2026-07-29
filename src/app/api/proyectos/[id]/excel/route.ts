import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { buildProyectoExcel } from "@/lib/excel-proyecto";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Proyecto no válido" }, { status: 400 });
  }

  const proyecto = await prisma.proyecto.findUnique({
    where: { id },
    include: {
      disenos: {
        orderBy: { fechaRegistro: "asc" },
        include: {
          cotizaciones: {
            orderBy: { fechaRegistro: "desc" },
          },
        },
      },
    },
  });

  if (!proyecto) {
    return NextResponse.json({ error: "Proyecto no encontrado" }, { status: 404 });
  }

  const { buffer, filename } = await buildProyectoExcel({
    cliente: proyecto.cliente,
    nombre: proyecto.nombre,
    fechaRegistro: proyecto.fechaRegistro,
    disenos: proyecto.disenos.map((d) => ({
      numeroParte: d.numeroParte,
      descripcion: d.descripcion,
      tipoMaterial: d.tipoMaterial,
      material: d.material,
      materialOpcional: d.materialOpcional,
      medidas: d.medidas,
      fechaRegistro: d.fechaRegistro,
      cotizaciones: d.cotizaciones.map((c) => ({
        proveedor: c.proveedor,
        precio: c.precio,
        tipoPrecio: c.tipoPrecio,
        notas: c.notas,
        justificacionCambio: c.justificacionCambio,
        fechaRegistro: c.fechaRegistro,
      })),
    })),
  });

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
