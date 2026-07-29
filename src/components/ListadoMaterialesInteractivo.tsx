"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { saveCertificadoMaterialAction } from "@/app/actions";
import { labelTipoMaterial } from "@/lib/materiales";

export type PartidaMateriales = {
  id: string;
  numeroParte: string;
  descripcion: string;
  tipoMaterial: string;
  material: string;
  materialOpcional: string | null;
  medidas: string;
  fechaRegistro: string;
  cliente: string;
  proyecto: string;
  numeroRequisicion: string | null;
  certificadoPath: string | null;
  certificadoNombre: string | null;
};

type Props = {
  partidas: PartidaMateriales[];
  anio: number;
  materiales: Array<{ value: string; label: string }>;
  disenos: string[];
  anios: number[];
};

export function ListadoMaterialesInteractivo({
  partidas,
  anio,
  materiales,
  disenos,
  anios,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pendingFilter, startFilter] = useTransition();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [numeroRequisicion, setNumeroRequisicion] = useState("");
  const [certificado, setCertificado] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, startSave] = useTransition();

  const estado = searchParams.get("estado") ?? "pendientes";

  const ordenadas = useMemo(() => {
    const pendientes = partidas.filter((p) => !p.certificadoPath);
    const cargadas = partidas.filter((p) => Boolean(p.certificadoPath));
    return [...pendientes, ...cargadas];
  }, [partidas]);

  function applyFilters(formData: FormData) {
    const params = new URLSearchParams();

    const estadoVal = String(formData.get("estado") ?? "").trim();
    if (estadoVal) params.set("estado", estadoVal);

    for (const m of formData.getAll("material").map(String).filter(Boolean)) {
      params.append("material", m);
    }

    const diseno = String(formData.get("diseno") ?? "").trim();
    if (diseno) params.set("diseno", diseno);

    const anioVal = String(formData.get("anio") ?? "").trim();
    if (anioVal) params.set("anio", anioVal);

    startFilter(() => {
      router.push(`/materiales?${params.toString()}`);
    });
  }

  function openEditor(partida: PartidaMateriales) {
    setError(null);
    setEditingId(partida.id);
    setNumeroRequisicion(partida.numeroRequisicion ?? "");
    setCertificado(null);
  }

  function saveEditor(disenoId: string) {
    setError(null);
    const formData = new FormData();
    formData.set("disenoId", disenoId);
    formData.set("numeroRequisicion", numeroRequisicion.trim());
    if (certificado) formData.set("certificado", certificado);

    startSave(async () => {
      const result = await saveCertificadoMaterialAction(formData);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      setEditingId(null);
      setCertificado(null);
      router.refresh();
    });
  }

  return (
    <div className="grid gap-4">
      <form
        className="grid gap-3 rounded-xl border border-[var(--line)] bg-white p-4 shadow-sm lg:grid-cols-[auto_1.4fr_1fr_auto_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          applyFilters(new FormData(e.currentTarget));
        }}
      >
        <label className="grid gap-1 text-sm content-start">
          <span className="font-medium">Estado</span>
          <select
            name="estado"
            defaultValue={estado}
            className="rounded-md border border-[var(--line)] px-3 py-2"
          >
            <option value="pendientes">Pendientes de certificado</option>
            <option value="cargados">Con certificado</option>
            <option value="todos">Todos solicitados</option>
          </select>
        </label>

        <label className="grid gap-1 text-sm content-start">
          <span className="font-medium">Material</span>
          <select
            name="material"
            defaultValue={searchParams.get("material") ?? ""}
            className="rounded-md border border-[var(--line)] px-3 py-2"
          >
            <option value="">Todos</option>
            {materiales.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1 text-sm content-start">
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

        <label className="grid gap-1 text-sm content-start">
          <span className="font-medium">Año</span>
          <select
            name="anio"
            defaultValue={
              anios.includes(anio) ? String(anio) : String(anios[0] ?? anio)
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
            {pendingFilter ? "…" : "Filtrar"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/materiales")}
            className="rounded-md border border-[var(--line)] px-4 py-2 text-sm"
          >
            Limpiar
          </button>
        </div>
      </form>

      <p className="text-xs text-[var(--muted)]">
        Solo ves materiales marcados como <strong>Solicitado</strong> por Ventas. Carga el
        certificado y el n.º de requisición.
      </p>

      {ordenadas.length === 0 ? (
        <p className="rounded-xl border border-[var(--line)] bg-white px-4 py-6 text-sm text-[var(--muted)]">
          No hay materiales solicitados con esos filtros en {anio}.
        </p>
      ) : (
        <div className="grid gap-2">
          {ordenadas.map((p) => {
            const isEditing = editingId === p.id;
            const pendiente = !p.certificadoPath;

            return (
              <div
                key={p.id}
                className={`overflow-hidden rounded-xl border bg-white shadow-sm ${
                  pendiente ? "border-amber-300" : "border-[var(--line)]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => (isEditing ? setEditingId(null) : openEditor(p))}
                  className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition hover:bg-[var(--surface)]"
                >
                  <div className="min-w-0">
                    <p className="font-semibold leading-snug">
                      {p.numeroParte}
                      <span className="font-normal text-[var(--muted)]">
                        {" "}
                        · {p.descripcion}
                      </span>
                      {pendiente ? (
                        <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800">
                          Pendiente
                        </span>
                      ) : (
                        <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-800">
                          Certificado
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--muted)]">
                      {p.cliente} · {p.proyecto} ·{" "}
                      {format(new Date(p.fechaRegistro), "dd MMM yyyy", { locale: es })}
                    </p>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      <span className="text-[var(--ink)]">{p.material}</span>
                      {p.materialOpcional ? ` + ${p.materialOpcional}` : ""}
                      {" · "}
                      {labelTipoMaterial(p.tipoMaterial)}
                      {" · "}
                      <span className="text-[var(--ink)]">{p.medidas}</span>
                    </p>
                    {!isEditing && (
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {p.numeroRequisicion
                          ? `Req. ${p.numeroRequisicion}`
                          : "Sin n.º de requisición"}
                        {p.certificadoPath && p.certificadoNombre
                          ? ` · ${p.certificadoNombre}`
                          : ""}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 text-sm font-medium text-[var(--accent)]">
                    {isEditing ? "Cerrar" : "Cargar"}
                  </span>
                </button>

                {isEditing && (
                  <div className="border-t border-[var(--line)] bg-[var(--surface)] px-4 py-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="grid gap-1 text-sm">
                        <span className="font-medium">N.º de requisición</span>
                        <input
                          value={numeroRequisicion}
                          onChange={(e) => setNumeroRequisicion(e.target.value)}
                          placeholder="Ej. REQ-2026-014"
                          className="rounded-md border border-[var(--line)] bg-white px-3 py-2 outline-none focus:border-[var(--accent)]"
                        />
                      </label>
                      <label className="grid gap-1 text-sm">
                        <span className="font-medium">Certificado</span>
                        <input
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx"
                          onChange={(e) =>
                            setCertificado(e.target.files?.[0] ?? null)
                          }
                          className="rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm"
                        />
                        {p.certificadoPath && (
                          <a
                            href={p.certificadoPath}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-[var(--accent)] underline-offset-2 hover:underline"
                          >
                            Ver certificado actual
                            {p.certificadoNombre ? ` (${p.certificadoNombre})` : ""}
                          </a>
                        )}
                      </label>
                    </div>

                    {error && (
                      <p className="mt-2 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                        {error}
                      </p>
                    )}

                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => saveEditor(p.id)}
                        className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-dark)] disabled:opacity-50"
                      >
                        {saving ? "Guardando…" : "Guardar"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-md border border-[var(--line)] px-4 py-2 text-sm"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
