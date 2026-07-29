"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  deleteCotizacionAction,
  saveCotizacionesDisenoAction,
} from "@/app/actions";
import { labelTipoMaterial } from "@/lib/materiales";
import { TIPOS_PRECIO, labelTipoPrecio, type TipoPrecioId } from "@/lib/tipos-precio";
import { ConfirmDialog } from "./ConfirmDialog";
import { MaterialesDropdown } from "./MaterialesDropdown";

export type PartidaCompras = {
  id: string;
  numeroParte: string;
  descripcion: string;
  tipoMaterial: string;
  material: string;
  materialOpcional: string | null;
  medidas: string;
  dibujoPath: string | null;
  fechaRegistro: string;
  cliente: string;
  proyecto: string;
  proyectoId: string;
  cotizaciones: Array<{
    id: string;
    proveedor: string;
    precio: string;
    tipoPrecio: string;
    notas: string | null;
    justificacionCambio: string | null;
    fechaRegistro: string;
  }>;
};

type ProveedorDraft = {
  key: string;
  /** Presente sólo si la cotización ya está guardada en la base de datos. */
  id?: string;
  proveedor: string;
  precio: string;
  tipoPrecio: TipoPrecioId;
  notas: string;
};

function emptyProveedor(key: string): ProveedorDraft {
  return { key, proveedor: "", precio: "", tipoPrecio: "POR_PIEZA", notas: "" };
}

function money(value: string | number) {
  return Number(value).toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
  });
}

type Props = {
  partidas: PartidaCompras[];
  anio: number;
  materiales: Array<{ value: string; label: string }>;
  disenos: string[];
  anios: number[];
};

export function ListadoComprasInteractivo({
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
  const [drafts, setDrafts] = useState<ProveedorDraft[]>([emptyProveedor("p1")]);
  const [justificacionCambio, setJustificacionCambio] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, startSave] = useTransition();
  const [porEliminar, setPorEliminar] = useState<{
    key: string;
    id: string;
    proveedor: string;
    precio: string;
  } | null>(null);
  const [eliminando, startEliminar] = useTransition();

  const estado = searchParams.get("estado") ?? "pendientes";
  const materialesSeleccionados = searchParams.getAll("material");

  const ordenadas = useMemo(() => {
    const pendientes = partidas.filter((p) => p.cotizaciones.length === 0);
    const cotizadas = partidas.filter((p) => p.cotizaciones.length > 0);
    return [...pendientes, ...cotizadas];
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
      router.push(`/compras?${params.toString()}`);
    });
  }

  function openEditor(partida: PartidaCompras) {
    setError(null);
    setEditingId(partida.id);
    setJustificacionCambio(
      partida.cotizaciones.find((c) => c.justificacionCambio)?.justificacionCambio ?? ""
    );
    if (partida.cotizaciones.length > 0) {
      setDrafts(
        partida.cotizaciones.slice(0, 3).map((c, i) => ({
          key: `p${i + 1}`,
          id: c.id,
          proveedor: c.proveedor,
          precio: String(c.precio),
          tipoPrecio: (c.tipoPrecio as TipoPrecioId) || "POR_PIEZA",
          notas: c.notas ?? "",
        }))
      );
    } else {
      setDrafts([emptyProveedor("p1")]);
    }
  }

  function eliminarCotizacion() {
    if (!porEliminar) return;
    const target = porEliminar;
    setError(null);

    startEliminar(async () => {
      const formData = new FormData();
      formData.set("cotizacionId", target.id);
      const result = await deleteCotizacionAction(formData);

      if ("error" in result) {
        setError(result.error);
        setPorEliminar(null);
        return;
      }

      setDrafts((prev) => {
        const rest = prev.filter((row) => row.key !== target.key);
        return rest.length > 0 ? rest : [emptyProveedor(`p1-${Date.now()}`)];
      });
      setPorEliminar(null);
      router.refresh();
    });
  }

  function saveEditor(disenoId: string) {
    setError(null);
    const formData = new FormData();
    formData.set("disenoId", disenoId);
    formData.set("count", String(drafts.length));
    formData.set("justificacionCambio", justificacionCambio.trim());
    drafts.forEach((d, i) => {
      formData.set(`proveedor_${i}`, d.proveedor.trim());
      formData.set(`precio_${i}`, d.precio.trim());
      formData.set(`tipoPrecio_${i}`, d.tipoPrecio);
      formData.set(`notas_${i}`, d.notas.trim());
    });

    startSave(async () => {
      const result = await saveCotizacionesDisenoAction(formData);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      setEditingId(null);
      setDrafts([emptyProveedor("p1")]);
      setJustificacionCambio("");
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
            <option value="pendientes">Pendientes de cotización</option>
            <option value="cotizados">Ya cotizados</option>
            <option value="todos">Todos</option>
          </select>
        </label>

        <label className="grid gap-1 text-sm content-start">
          <span className="font-medium">Materiales</span>
          <MaterialesDropdown
            materiales={materiales}
            seleccionados={materialesSeleccionados}
          />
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
            onClick={() => router.push("/compras")}
            className="rounded-md border border-[var(--line)] px-4 py-2 text-sm"
          >
            Limpiar
          </button>
        </div>
      </form>

      <p className="text-xs text-[var(--muted)]">
        {estado === "pendientes"
          ? "Pendientes de cotización (vista inicial). Clic en una partida para cargar precio, notas y proveedores (1 a 3)."
          : "Clic en una partida para editar sus cotizaciones."}
      </p>

      {ordenadas.length === 0 ? (
        <p className="rounded-xl border border-[var(--line)] bg-white px-4 py-6 text-sm text-[var(--muted)]">
          No hay partidas con esos filtros en {anio}.
        </p>
      ) : (
        <div className="grid gap-2">
          {ordenadas.map((p) => {
            const isEditing = editingId === p.id;
            const pendiente = p.cotizaciones.length === 0;

            return (
              <div
                key={p.id}
                className={`overflow-hidden rounded-xl border bg-white shadow-sm ${
                  pendiente
                    ? "border-amber-300"
                    : "border-[var(--line)]"
                }`}
              >
                <div className="flex items-start gap-3 px-4 py-3 transition hover:bg-[var(--surface)]">
                  <button
                    type="button"
                    onClick={() => (isEditing ? setEditingId(null) : openEditor(p))}
                    className="flex min-w-0 flex-1 items-start justify-between gap-3 text-left"
                  >
                    <div className="min-w-0">
                    <p className="font-semibold leading-snug">
                      {p.numeroParte}
                      <span className="font-normal text-[var(--muted)]">
                        {" "}
                        · {p.descripcion}
                      </span>
                      {pendiente && (
                        <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800">
                          Pendiente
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
                    {!pendiente && !isEditing && (
                      <div className="mt-1 space-y-0.5 text-xs text-[var(--muted)]">
                        <p>
                          {p.cotizaciones
                            .map(
                              (c) =>
                                `${c.proveedor} ${money(c.precio)} (${labelTipoPrecio(c.tipoPrecio)}) · Cargada: ${format(new Date(c.fechaRegistro), "dd MMM yyyy", { locale: es })}`
                            )
                            .join(" · ")}
                        </p>
                        {p.cotizaciones.find((c) => c.justificacionCambio)
                          ?.justificacionCambio && (
                          <p>
                            Justificación:{" "}
                            {
                              p.cotizaciones.find((c) => c.justificacionCambio)
                                ?.justificacionCambio
                            }
                          </p>
                        )}
                      </div>
                    )}
                    </div>
                    <span className="shrink-0 text-sm font-medium text-[var(--accent)]">
                      {isEditing ? "Cerrar" : "Editar"}
                    </span>
                  </button>
                  {p.dibujoPath && (
                    <a
                      href={p.dibujoPath}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 text-sm font-medium text-[var(--accent)] hover:underline"
                    >
                      Dibujo
                    </a>
                  )}
                </div>

                {isEditing && (
                  <div className="border-t border-[var(--line)] bg-[var(--surface)] px-4 py-3">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold">
                        Cotizaciones (mín. 1 · máx. 3)
                      </p>
                      {drafts.length < 3 && (
                        <button
                          type="button"
                          onClick={() =>
                            setDrafts((prev) => [
                              ...prev,
                              emptyProveedor(`p${prev.length + 1}-${Date.now()}`),
                            ])
                          }
                          className="text-xs font-semibold text-[var(--accent)] hover:underline"
                        >
                          + Proveedor
                        </button>
                      )}
                    </div>

                    <div className="grid gap-2">
                      {drafts.map((d, index) => (
                        <div
                          key={d.key}
                          className="grid gap-2 rounded-lg border border-[var(--line)] bg-white p-2 sm:grid-cols-12"
                        >
                          <input
                            value={d.proveedor}
                            onChange={(e) =>
                              setDrafts((prev) =>
                                prev.map((row) =>
                                  row.key === d.key
                                    ? { ...row, proveedor: e.target.value }
                                    : row
                                )
                              )
                            }
                            placeholder={`Proveedor ${index + 1}`}
                            className="rounded-md border border-[var(--line)] px-2.5 py-1.5 text-sm sm:col-span-3"
                          />
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={d.precio}
                            onChange={(e) =>
                              setDrafts((prev) =>
                                prev.map((row) =>
                                  row.key === d.key
                                    ? { ...row, precio: e.target.value }
                                    : row
                                )
                              )
                            }
                            placeholder="Precio"
                            className="rounded-md border border-[var(--line)] px-2.5 py-1.5 text-sm sm:col-span-2"
                          />
                          <select
                            value={d.tipoPrecio}
                            onChange={(e) =>
                              setDrafts((prev) =>
                                prev.map((row) =>
                                  row.key === d.key
                                    ? {
                                        ...row,
                                        tipoPrecio: e.target.value as TipoPrecioId,
                                      }
                                    : row
                                )
                              )
                            }
                            className="rounded-md border border-[var(--line)] px-2.5 py-1.5 text-sm sm:col-span-2"
                          >
                            {TIPOS_PRECIO.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.label}
                              </option>
                            ))}
                          </select>
                          <input
                            value={d.notas}
                            onChange={(e) =>
                              setDrafts((prev) =>
                                prev.map((row) =>
                                  row.key === d.key
                                    ? { ...row, notas: e.target.value }
                                    : row
                                )
                              )
                            }
                            placeholder="Notas"
                            className="rounded-md border border-[var(--line)] px-2.5 py-1.5 text-sm sm:col-span-4"
                          />
                          {d.id ? (
                            <button
                              type="button"
                              onClick={() =>
                                setPorEliminar({
                                  key: d.key,
                                  id: d.id as string,
                                  proveedor: d.proveedor,
                                  precio: d.precio,
                                })
                              }
                              className="text-xs font-medium text-red-700 hover:underline sm:col-span-1"
                            >
                              Eliminar
                            </button>
                          ) : drafts.length > 1 ? (
                            <button
                              type="button"
                              onClick={() =>
                                setDrafts((prev) => prev.filter((row) => row.key !== d.key))
                              }
                              className="text-xs text-red-700 hover:underline sm:col-span-1"
                            >
                              Quitar
                            </button>
                          ) : (
                            <span className="sm:col-span-1" />
                          )}
                        </div>
                      ))}
                    </div>

                    <label className="mt-2 grid gap-1 text-sm">
                      <span className="font-medium">Justificación de cambio</span>
                      <textarea
                        value={justificacionCambio}
                        onChange={(e) => setJustificacionCambio(e.target.value)}
                        rows={2}
                        placeholder="Motivo del cambio de precio, proveedor o condiciones…"
                        className="rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                      />
                    </label>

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
                        {saving ? "Guardando…" : "Guardar cotización"}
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

      <ConfirmDialog
        abierto={porEliminar !== null}
        procesando={eliminando}
        titulo="Eliminar cotización"
        mensaje={
          porEliminar
            ? `¿Seguro que quieres eliminar la cotización de "${porEliminar.proveedor || "proveedor sin nombre"}"${porEliminar.precio ? ` por ${money(porEliminar.precio)}` : ""}?`
            : ""
        }
        detalle="La partida quedará pendiente si no queda ninguna otra cotización."
        onConfirmar={eliminarCotizacion}
        onCancelar={() => setPorEliminar(null)}
      />
    </div>
  );
}
