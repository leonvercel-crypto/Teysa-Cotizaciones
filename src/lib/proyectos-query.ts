import type { Prisma, TipoMaterial } from "@/generated/prisma/client";
import { TIPOS_MATERIAL, labelTipoMaterial } from "@/lib/materiales";
import { prisma } from "@/lib/prisma";

export type ListadoFilters = {
  materiales?: string[];
  cliente?: string;
  proyecto?: string;
  diseno?: string;
  anio?: string;
  soloSolicitados?: boolean;
};

export type ProyectoListado = {
  id: string;
  cliente: string;
  nombre: string;
  fechaRegistro: Date;
  disenos: Array<{
    id: string;
    numeroParte: string;
    descripcion: string;
    tipoMaterial: string;
    material: string;
    materialOpcional: string | null;
    medidas: string;
    dibujoPath: string | null;
    dibujoNombre: string | null;
    solicitado: boolean;
    numeroRequisicion: string | null;
    certificadoPath: string | null;
    certificadoNombre: string | null;
    fechaRegistro: Date;
    cotizaciones: Array<{
      id: string;
      proveedor: string;
      precio: { toString(): string };
      tipoPrecio: string;
      notas: string | null;
      justificacionCambio: string | null;
      fechaRegistro: Date;
    }>;
  }>;
};

export function parseMaterialesParam(
  raw: string | string[] | undefined
): string[] {
  if (!raw) return [];
  const list = Array.isArray(raw) ? raw : raw.split(",");
  return [...new Set(list.map((s) => s.trim()).filter(Boolean))];
}

export async function getAniosConRegistros(): Promise<number[]> {
  const rows = await prisma.proyecto.findMany({
    select: { fechaRegistro: true },
  });
  const anios = [
    ...new Set(rows.map((r) => r.fechaRegistro.getFullYear())),
  ].sort((a, b) => b - a);
  return anios;
}

export async function resolveAnio(
  anioParam: string | undefined,
  aniosConRegistros?: number[]
): Promise<number> {
  const anios = aniosConRegistros ?? (await getAniosConRegistros());
  const current = new Date().getFullYear();

  if (anioParam) {
    const parsed = Number(anioParam);
    if (Number.isFinite(parsed) && anios.includes(parsed)) return parsed;
  }

  if (anios.includes(current)) return current;
  return anios[0] ?? current;
}

function materialClause(value: string): Prisma.DisenoWhereInput {
  const esTipo = TIPOS_MATERIAL.some((t) => t.id === value);
  if (esTipo) {
    return { tipoMaterial: value as TipoMaterial };
  }
  return {
    OR: [
      { material: { contains: value, mode: "insensitive" } },
      { materialOpcional: { contains: value, mode: "insensitive" } },
    ],
  };
}

function buildDisenoWhere(filters: ListadoFilters): Prisma.DisenoWhereInput | undefined {
  const parts: Prisma.DisenoWhereInput[] = [];

  if (filters.materiales && filters.materiales.length > 0) {
    parts.push({
      OR: filters.materiales.map((m) => materialClause(m)),
    });
  }

  if (filters.diseno) {
    parts.push({
      OR: [
        { numeroParte: { contains: filters.diseno, mode: "insensitive" } },
        { descripcion: { contains: filters.diseno, mode: "insensitive" } },
      ],
    });
  }

  if (filters.soloSolicitados) {
    parts.push({ solicitado: true });
  }

  if (parts.length === 0) return undefined;
  if (parts.length === 1) return parts[0];
  return { AND: parts };
}

export async function getProyectosListado(
  filters: ListadoFilters
): Promise<{ proyectos: ProyectoListado[]; anio: number; anios: number[] }> {
  const anios = await getAniosConRegistros();
  const anio = await resolveAnio(filters.anio, anios);
  const from = new Date(anio, 0, 1);
  const to = new Date(anio + 1, 0, 1);
  const disenoWhere = buildDisenoWhere(filters);

  const where: Prisma.ProyectoWhereInput = {
    fechaRegistro: {
      gte: from,
      lt: to,
    },
  };

  if (filters.cliente) {
    where.cliente = filters.cliente;
  }
  if (filters.proyecto) {
    where.nombre = filters.proyecto;
  }

  if (disenoWhere) {
    where.disenos = { some: disenoWhere };
  }

  const proyectos = await prisma.proyecto.findMany({
    where,
    orderBy: { fechaRegistro: "desc" },
    include: {
      disenos: {
        where: disenoWhere,
        orderBy: { fechaRegistro: "asc" },
        include: {
          cotizaciones: {
            orderBy: { fechaRegistro: "desc" },
          },
        },
      },
    },
  });

  return { proyectos, anio, anios };
}

export async function getFiltroOpciones(anio: number, anios: number[]) {
  const from = new Date(anio, 0, 1);
  const to = new Date(anio + 1, 0, 1);

  const proyectos = await prisma.proyecto.findMany({
    where: { fechaRegistro: { gte: from, lt: to } },
    select: {
      cliente: true,
      nombre: true,
      disenos: {
        select: {
          numeroParte: true,
          descripcion: true,
          material: true,
          tipoMaterial: true,
        },
      },
    },
  });

  const clientes = [...new Set(proyectos.map((p) => p.cliente))].sort();
  const nombresProyecto = [...new Set(proyectos.map((p) => p.nombre))].sort();
  const disenos = [
    ...new Set(
      proyectos.flatMap((p) =>
        p.disenos.flatMap((d) => [d.numeroParte, d.descripcion])
      )
    ),
  ].sort();

  const materialesMap = new Map<string, string>();
  for (const p of proyectos) {
    for (const d of p.disenos) {
      materialesMap.set(d.material, d.material);
      materialesMap.set(d.tipoMaterial, labelTipoMaterial(d.tipoMaterial));
    }
  }
  const materiales = [...materialesMap.entries()]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, "es"));

  return { clientes, nombresProyecto, disenos, materiales, anios };
}
