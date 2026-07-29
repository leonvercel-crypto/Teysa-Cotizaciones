import { Suspense } from "react";
import { AppShell } from "@/components/AppShell";
import {
  ListadoMaterialesInteractivo,
  type PartidaMateriales,
} from "@/components/ListadoMaterialesInteractivo";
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

export default async function MaterialesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const session = await getSession();
  if (!session || session.rol !== "MATERIALES") redirect("/login");

  const params = await searchParams;
  const estado = params.estado ?? "pendientes";
  const filters: ListadoFilters = {
    materiales: parseMaterialesParam(params.material),
    diseno: params.diseno,
    anio: params.anio,
    soloSolicitados: true,
  };

  const { proyectos, anio, anios } = await getProyectosListado(filters);
  const opciones = await getFiltroOpciones(anio, anios);

  let partidas: PartidaMateriales[] = proyectos.flatMap((p) =>
    p.disenos
      .filter((d) => d.solicitado)
      .map((d) => ({
        id: d.id,
        numeroParte: d.numeroParte,
        descripcion: d.descripcion,
        tipoMaterial: d.tipoMaterial,
        material: d.material,
        materialOpcional: d.materialOpcional,
        medidas: d.medidas,
        fechaRegistro: d.fechaRegistro.toISOString(),
        cliente: p.cliente,
        proyecto: p.nombre,
        numeroRequisicion: d.numeroRequisicion,
        certificadoPath: d.certificadoPath,
        certificadoNombre: d.certificadoNombre,
      }))
  );

  if (estado === "pendientes") {
    partidas = partidas.filter((p) => !p.certificadoPath);
  } else if (estado === "cargados") {
    partidas = partidas.filter((p) => Boolean(p.certificadoPath));
  }

  return (
    <AppShell user={session} title="Área de Materiales">
      <div className="grid gap-6">
        <div>
          <h2 className="text-lg font-semibold">Certificados de material</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Solo aparecen materiales marcados como solicitados por Ventas. Adjunta el
            certificado y el número de requisición.
          </p>
        </div>

        <Suspense fallback={<div className="text-sm text-[var(--muted)]">Cargando…</div>}>
          <ListadoMaterialesInteractivo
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
