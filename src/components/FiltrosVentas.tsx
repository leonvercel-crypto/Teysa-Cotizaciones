"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

type Props = {
  clientes: string[];
  proyectos: string[];
  disenos: string[];
  anios: number[];
  anioActual: number;
};

/** Filtros propios del área de Ventas. */
export function FiltrosVentas({
  clientes,
  proyectos,
  disenos,
  anios,
  anioActual,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  function apply(formData: FormData) {
    const params = new URLSearchParams();
    for (const key of ["cliente", "proyecto", "diseno", "anio"]) {
      const value = String(formData.get(key) ?? "").trim();
      if (value) params.set(key, value);
    }
    startTransition(() => {
      router.push(`/ventas?${params.toString()}`);
    });
  }

  return (
    <form
      className="grid gap-3 rounded-xl border border-[var(--line)] bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5"
      onSubmit={(e) => {
        e.preventDefault();
        apply(new FormData(e.currentTarget));
      }}
    >
      <label className="grid gap-1 text-sm">
        <span className="font-medium">Cliente</span>
        <select
          name="cliente"
          defaultValue={searchParams.get("cliente") ?? ""}
          className="rounded-md border border-[var(--line)] px-3 py-2"
        >
          <option value="">Todos</option>
          {clientes.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1 text-sm">
        <span className="font-medium">Proyecto</span>
        <select
          name="proyecto"
          defaultValue={searchParams.get("proyecto") ?? ""}
          className="rounded-md border border-[var(--line)] px-3 py-2"
        >
          <option value="">Todos</option>
          {proyectos.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1 text-sm">
        <span className="font-medium">Diseño</span>
        <select
          name="diseno"
          defaultValue={searchParams.get("diseno") ?? ""}
          className="rounded-md border border-[var(--line)] px-3 py-2"
        >
          <option value="">Todos</option>
          {disenos.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1 text-sm">
        <span className="font-medium">Año</span>
        <select
          name="anio"
          defaultValue={
            anios.includes(anioActual)
              ? String(anioActual)
              : String(anios[0] ?? anioActual)
          }
          className="rounded-md border border-[var(--line)] px-3 py-2"
          disabled={anios.length === 0}
        >
          {anios.length === 0 ? (
            <option value="">Sin registros</option>
          ) : (
            anios.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))
          )}
        </select>
      </label>

      <div className="flex items-end gap-2">
        <button
          type="submit"
          className="rounded-md bg-[var(--ink)] px-4 py-2 text-sm font-semibold text-white"
        >
          {pending ? "Buscando…" : "Buscar"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/ventas")}
          className="rounded-md border border-[var(--line)] px-4 py-2 text-sm"
        >
          Limpiar
        </button>
      </div>
    </form>
  );
}
