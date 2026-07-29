import { Suspense } from "react";
import { AppShell } from "@/components/AppShell";
import { FiltrosVentas } from "@/components/FiltrosVentas";
import { ListadoProyectos } from "@/components/ListadoProyectos";
import { ProyectoDisenosForm } from "@/components/ProyectoDisenosForm";
import { getSession } from "@/lib/auth";
import { getFiltroOpciones, getProyectosListado } from "@/lib/proyectos-query";
import { redirect } from "next/navigation";

type SearchParams = Promise<{
  cliente?: string;
  proyecto?: string;
  diseno?: string;
  anio?: string;
}>;

export default async function VentasPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const session = await getSession();
  if (!session || session.rol !== "VENTAS") redirect("/login");

  const params = await searchParams;
  const { proyectos, anio, anios } = await getProyectosListado({
    cliente: params.cliente,
    proyecto: params.proyecto,
    diseno: params.diseno,
    anio: params.anio,
  });
  const opciones = await getFiltroOpciones(anio, anios);

  const proyectosSerializados = proyectos.map((p) => ({
    ...p,
    fechaRegistro: p.fechaRegistro.toISOString(),
    disenos: p.disenos.map((d) => ({
      ...d,
      cotizaciones: d.cotizaciones.map((c) => ({
        ...c,
        precio: c.precio.toString(),
        fechaRegistro: c.fechaRegistro.toISOString(),
      })),
    })),
  }));

  return (
    <AppShell user={session} title="Área de Ventas">
      <div className="grid gap-8">
        <ProyectoDisenosForm />

        <section className="grid gap-4">
          <div>
            <h2 className="text-lg font-semibold">Proyectos y cotizaciones</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Filtra por cliente, proyecto o diseño. Puedes editar proyecto o cada diseño; las
              cotizaciones muestran la fecha en que se cargaron.
            </p>
          </div>

          <Suspense fallback={<div className="text-sm text-[var(--muted)]">Cargando filtros…</div>}>
            <FiltrosVentas
              clientes={opciones.clientes}
              proyectos={opciones.nombresProyecto}
              disenos={opciones.disenos}
              anios={opciones.anios}
              anioActual={anio}
            />
          </Suspense>

          <ListadoProyectos proyectos={proyectosSerializados} anio={anio} />
        </section>
      </div>
    </AppShell>
  );
}
