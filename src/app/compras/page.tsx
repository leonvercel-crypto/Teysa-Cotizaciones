import { Suspense } from "react";
import { AppShell } from "@/components/AppShell";
import {
  ListadoComprasInteractivo,
  type PartidaCompras,
} from "@/components/ListadoComprasInteractivo";
import { getSession } from "@/lib/auth";
import {
  getFiltroOpciones,
  getProyectosListado,
  parseMaterialesParam,
  type ListadoFilters,
} from "@/lib/proyectos-query";
import { redirect } from "next/navigation";

type SearchParams = Promise<{
  material?: string | string[];
  diseno?: string;
  anio?: string;
  estado?: string;
}>;

export default async function ComprasPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const session = await getSession();
  if (!session || session.rol !== "COMPRAS") redirect("/login");

  const params = await searchParams;
  const estado = params.estado ?? "pendientes";
  const filters: ListadoFilters = {
    materiales: parseMaterialesParam(params.material),
    diseno: params.diseno,
    anio: params.anio,
  };

  const { proyectos, anio, anios } = await getProyectosListado(filters);
  const opciones = await getFiltroOpciones(anio, anios);

  let partidas: PartidaCompras[] = proyectos.flatMap((p) =>
    p.disenos.map((d) => ({
      id: d.id,
      numeroParte: d.numeroParte,
      descripcion: d.descripcion,
      tipoMaterial: d.tipoMaterial,
      material: d.material,
      materialOpcional: d.materialOpcional,
      medidas: d.medidas,
      dibujoPath: d.dibujoPath,
      fechaRegistro: d.fechaRegistro.toISOString(),
      cliente: p.cliente,
      proyecto: p.nombre,
      proyectoId: p.id,
      cotizaciones: d.cotizaciones.map((c) => ({
        id: c.id,
        proveedor: c.proveedor,
        precio: c.precio.toString(),
        tipoPrecio: c.tipoPrecio,
        notas: c.notas,
        justificacionCambio: c.justificacionCambio,
        fechaRegistro: c.fechaRegistro.toISOString(),
      })),
    }))
  );

  if (estado === "pendientes") {
    partidas = partidas.filter((p) => p.cotizaciones.length === 0);
  } else if (estado === "cotizados") {
    partidas = partidas.filter((p) => p.cotizaciones.length > 0);
  }

  partidas = [
    ...partidas.filter((p) => p.cotizaciones.length === 0),
    ...partidas.filter((p) => p.cotizaciones.length > 0),
  ];

  return (
    <AppShell user={session} title="Área de Compras">
      <div className="grid gap-6">
        <div>
          <h2 className="text-lg font-semibold">Cotización de partidas</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Al abrir ves pendientes. Selecciona uno o más materiales; solo años con registros.
          </p>
        </div>

        <Suspense fallback={<div className="text-sm text-[var(--muted)]">Cargando…</div>}>
          <ListadoComprasInteractivo
            partidas={partidas}
            anio={anio}
            materiales={opciones.materiales}
            disenos={opciones.disenos}
            anios={opciones.anios}
          />
        </Suspense>
      </div>
    </AppShell>
  );
}
