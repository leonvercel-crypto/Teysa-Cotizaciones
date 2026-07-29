"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  deleteDisenoAction,
  deleteProyectoAction,
  saveDisenoAction,
  toggleSolicitadoAction,
  updateDisenoAction,
  updateProyectoAction,
} from "@/app/actions";
import { TIPOS_MATERIAL, getTipoMaterial, labelTipoMaterial } from "@/lib/materiales";
import { labelTipoPrecio } from "@/lib/tipos-precio";
import { ConfirmDialog } from "./ConfirmDialog";

export type ProyectoListItem = {
  id: string;
  cliente: string;
  nombre: string;
  fechaRegistro: string | Date;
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
    solicitado?: boolean;
    numeroRequisicion?: string | null;
    certificadoPath?: string | null;
    certificadoNombre?: string | null;
    cotizaciones: Array<{
      id: string;
      proveedor: string;
      precio: string | number;
      tipoPrecio?: string;
      notas: string | null;
      justificacionCambio?: string | null;
      fechaRegistro: string | Date;
    }>;
  }>;
};

function money(value: string | number) {
  return Number(value).toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
  });
}

function toDate(value: string | Date) {
  return typeof value === "string" ? new Date(value) : value;
}

type Confirmacion =
  | { tipo: "proyecto"; id: string; nombre: string; disenos: number }
  | { tipo: "diseno"; id: string; nombre: string; cotizaciones: number };

export function ListadoProyectos({
  proyectos,
  anio,
}: {
  proyectos: ProyectoListItem[];
  anio: number;
}) {
  const router = useRouter();
  const [abierto, setAbierto] = useState<string | null>(null);
  const [editProyectoId, setEditProyectoId] = useState<string | null>(null);
  const [editDisenoId, setEditDisenoId] = useState<string | null>(null);
  const [addDisenoProyectoId, setAddDisenoProyectoId] = useState<string | null>(null);
  const [tipoMaterialNuevo, setTipoMaterialNuevo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [confirmacion, setConfirmacion] = useState<Confirmacion | null>(null);
  const [eliminando, startEliminar] = useTransition();

  function ejecutarEliminacion() {
    if (!confirmacion) return;
    const target = confirmacion;
    setError(null);

    startEliminar(async () => {
      const formData = new FormData();
      let result: { error: string } | { ok: true };

      if (target.tipo === "proyecto") {
        formData.set("proyectoId", target.id);
        result = await deleteProyectoAction(formData);
      } else {
        formData.set("disenoId", target.id);
        result = await deleteDisenoAction(formData);
      }

      if ("error" in result) {
        setError(result.error);
        setConfirmacion(null);
        return;
      }

      if (target.tipo === "proyecto") {
        setAbierto(null);
        setEditProyectoId(null);
        setEditDisenoId(null);
      }
      setConfirmacion(null);
      router.refresh();
    });
  }

  if (proyectos.length === 0) {
    return (
      <p className="rounded-xl border border-[var(--line)] bg-white px-4 py-6 text-sm text-[var(--muted)]">
        No hay proyectos en {anio} con esos filtros.
      </p>
    );
  }

  return (
    <div className="grid gap-2">
      <p className="text-xs text-[var(--muted)]">
        Mostrando proyectos de {anio}. Abre un proyecto para ver diseños, cotizaciones y editar.
      </p>

      {error && abierto === null && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      {proyectos.map((p) => {
        const isOpen = abierto === p.id;
        const fecha = toDate(p.fechaRegistro);
        const cotizadas = p.disenos.filter((d) => d.cotizaciones.length > 0).length;
        const editingProyecto = editProyectoId === p.id;

        return (
          <div
            key={p.id}
            className="overflow-hidden rounded-xl border border-[var(--line)] bg-white shadow-sm"
          >
            <div className="flex w-full items-center justify-between gap-3 px-4 py-3">
              <button
                type="button"
                onClick={() => setAbierto(isOpen ? null : p.id)}
                className="min-w-0 flex-1 text-left transition hover:opacity-80"
              >
                <p className="font-semibold leading-snug">
                  {p.nombre}
                  <span className="ml-2 font-normal text-[var(--muted)]">{p.cliente}</span>
                </p>
                <p className="mt-0.5 text-xs text-[var(--muted)]">
                  {format(fecha, "dd MMM yyyy", { locale: es })} · {p.disenos.length}{" "}
                  diseño{p.disenos.length === 1 ? "" : "s"}
                  {cotizadas > 0 ? ` · ${cotizadas} con cotización` : " · sin cotizar"}
                </p>
              </button>
              <div className="flex shrink-0 items-center gap-3">
                <a
                  href={`/api/proyectos/${p.id}/excel`}
                  className="text-sm font-medium text-[var(--accent)]"
                  title="Descargar Excel del proyecto"
                >
                  Excel
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setAbierto(p.id);
                    setEditProyectoId(editingProyecto ? null : p.id);
                    setEditDisenoId(null);
                    setError(null);
                  }}
                  className="text-sm font-medium text-[var(--accent)]"
                >
                  {editingProyecto ? "Cancelar" : "Editar proyecto"}
                </button>
                <button
                  type="button"
                  onClick={() => setAbierto(isOpen ? null : p.id)}
                  className="text-sm text-[var(--accent)]"
                >
                  {isOpen ? "Ocultar" : "Ver diseños"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setConfirmacion({
                      tipo: "proyecto",
                      id: p.id,
                      nombre: `${p.nombre} · ${p.cliente}`,
                      disenos: p.disenos.length,
                    })
                  }
                  className="text-sm font-medium text-red-700"
                >
                  Eliminar
                </button>
              </div>
            </div>

            {isOpen && (
              <div className="border-t border-[var(--line)] bg-[var(--surface)] px-3 py-3">
                {editingProyecto && (
                  <form
                    className="mb-3 grid gap-2 rounded-lg border border-[var(--line)] bg-white p-3 sm:grid-cols-3"
                    onSubmit={(e) => {
                      e.preventDefault();
                      setError(null);
                      const formData = new FormData(e.currentTarget);
                      startTransition(async () => {
                        const result = await updateProyectoAction(formData);
                        if (result && "error" in result && result.error) {
                          setError(result.error);
                          return;
                        }
                        setEditProyectoId(null);
                        router.refresh();
                      });
                    }}
                  >
                    <input type="hidden" name="proyectoId" value={p.id} />
                    <label className="grid gap-1 text-sm">
                      <span className="font-medium">Cliente</span>
                      <input
                        name="cliente"
                        defaultValue={p.cliente}
                        required
                        className="rounded-md border border-[var(--line)] px-2.5 py-1.5"
                      />
                    </label>
                    <label className="grid gap-1 text-sm">
                      <span className="font-medium">Proyecto</span>
                      <input
                        name="nombre"
                        defaultValue={p.nombre}
                        required
                        className="rounded-md border border-[var(--line)] px-2.5 py-1.5"
                      />
                    </label>
                    <div className="flex items-end">
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          disabled={pending}
                          className="rounded-md bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
                        >
                          {pending ? "Guardando…" : "Guardar proyecto"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            {
                              setAddDisenoProyectoId(
                                addDisenoProyectoId === p.id ? null : p.id
                              );
                              setTipoMaterialNuevo("");
                            }
                          }
                          className="rounded-md border border-[var(--accent)] px-3 py-2 text-sm font-semibold text-[var(--accent)]"
                        >
                          {addDisenoProyectoId === p.id
                            ? "Cancelar diseño"
                            : "+ Agregar diseño"}
                        </button>
                      </div>
                    </div>
                  </form>
                )}

                {editingProyecto && addDisenoProyectoId === p.id && (
                  <form
                    className="mb-3 grid gap-2 rounded-lg border border-[var(--accent)]/40 bg-white p-3"
                    onSubmit={(e) => {
                      e.preventDefault();
                      setError(null);
                      const formData = new FormData(e.currentTarget);
                      startTransition(async () => {
                        const result = await saveDisenoAction(formData);
                        if ("error" in result) {
                          setError(result.error);
                          return;
                        }
                        setAddDisenoProyectoId(null);
                        setTipoMaterialNuevo("");
                        router.refresh();
                      });
                    }}
                  >
                    <input type="hidden" name="proyectoId" value={p.id} />
                    <p className="text-sm font-semibold">Agregar diseño al proyecto</p>
                    <div className="grid gap-2 sm:grid-cols-3">
                      <input
                        name="numeroParte"
                        required
                        placeholder="N.º parte"
                        className="rounded-md border border-[var(--line)] px-2.5 py-1.5"
                      />
                      <input
                        name="descripcion"
                        required
                        placeholder="Descripción"
                        className="rounded-md border border-[var(--line)] px-2.5 py-1.5"
                      />
                      <select
                        name="tipoMaterial"
                        required
                        value={tipoMaterialNuevo}
                        onChange={(e) => setTipoMaterialNuevo(e.target.value)}
                        className="rounded-md border border-[var(--line)] px-2.5 py-1.5"
                      >
                        <option value="" disabled>
                          Tipo de material
                        </option>
                        {TIPOS_MATERIAL.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    {getTipoMaterial(tipoMaterialNuevo) && (
                      <div className="rounded-md border border-[var(--accent)]/25 bg-[var(--accent)]/5 px-3 py-2 text-xs">
                        <p className="font-semibold text-[var(--accent)]">
                          Medidas necesarias:{" "}
                          {getTipoMaterial(tipoMaterialNuevo)?.identificacion}
                        </p>
                        <p className="mt-0.5 text-[var(--muted)]">
                          {getTipoMaterial(tipoMaterialNuevo)?.leyenda} Ejemplo:{" "}
                          {getTipoMaterial(tipoMaterialNuevo)?.ejemplo}
                        </p>
                      </div>
                    )}
                    <div className="grid gap-2 sm:grid-cols-3">
                      <input
                        name="material"
                        required
                        placeholder="Material"
                        className="rounded-md border border-[var(--line)] px-2.5 py-1.5"
                      />
                      <input
                        name="materialOpcional"
                        placeholder="2.º material (opcional)"
                        className="rounded-md border border-[var(--line)] px-2.5 py-1.5"
                      />
                      <input
                        name="medidas"
                        required
                        placeholder={
                          getTipoMaterial(tipoMaterialNuevo)
                            ? `Medidas (${getTipoMaterial(tipoMaterialNuevo)?.identificacion})`
                            : "Medidas"
                        }
                        className="rounded-md border border-[var(--line)] px-2.5 py-1.5"
                      />
                    </div>
                    <label className="grid gap-1 text-xs text-[var(--muted)]">
                      <span>Dibujo (opcional)</span>
                      <input
                        type="file"
                        name="dibujo"
                        accept=".pdf,.png,.jpg,.jpeg,.webp,.dwg,.dxf,.svg"
                        className="text-sm"
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={pending}
                      className="w-fit rounded-md bg-[var(--accent)] px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      {pending ? "Guardando…" : "Guardar nuevo diseño"}
                    </button>
                  </form>
                )}

                <div className="grid gap-2">
                  {p.disenos.map((d) => {
                    const editing = editDisenoId === d.id;
                    return (
                      <div
                        key={d.id}
                        className="rounded-lg border border-[var(--line)] bg-white px-3 py-2 text-sm"
                      >
                        {!editing ? (
                          <>
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="font-medium leading-snug">
                                  {d.numeroParte}
                                  <span className="font-normal text-[var(--muted)]">
                                    {" "}
                                    · {d.descripcion}
                                  </span>
                                  {d.dibujoPath && (
                                    <>
                                      {" · "}
                                      <a
                                        href={d.dibujoPath}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="font-normal text-[var(--accent)] underline-offset-2 hover:underline"
                                      >
                                        dibujo
                                      </a>
                                    </>
                                  )}
                                </p>
                                <p className="mt-0.5 leading-snug text-[var(--muted)]">
                                  <span className="text-[var(--ink)]">{d.material}</span>
                                  {d.materialOpcional ? ` + ${d.materialOpcional}` : ""}
                                  {" · "}
                                  {labelTipoMaterial(d.tipoMaterial)}
                                  {" · "}
                                  <span className="text-[var(--ink)]">{d.medidas}</span>
                                </p>
                                <label className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-[var(--ink)]">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(d.solicitado)}
                                    disabled={pending}
                                    onChange={(e) => {
                                      const solicitado = e.target.checked;
                                      const formData = new FormData();
                                      formData.set("disenoId", d.id);
                                      formData.set("solicitado", String(solicitado));
                                      setError(null);
                                      startTransition(async () => {
                                        const result = await toggleSolicitadoAction(formData);
                                        if ("error" in result) {
                                          setError(result.error);
                                          return;
                                        }
                                        router.refresh();
                                      });
                                    }}
                                    className="size-4 accent-[var(--accent)]"
                                  />
                                  Solicitado
                                  {d.solicitado && d.certificadoPath && (
                                    <span className="font-normal text-[var(--muted)]">
                                      · certificado cargado
                                    </span>
                                  )}
                                  {d.solicitado && d.numeroRequisicion && (
                                    <span className="font-normal text-[var(--muted)]">
                                      · Req. {d.numeroRequisicion}
                                    </span>
                                  )}
                                </label>
                                {d.certificadoPath && (
                                  <a
                                    href={d.certificadoPath}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="ml-3 text-xs font-medium text-[var(--accent)] hover:underline"
                                  >
                                    Ver certificado
                                  </a>
                                )}
                              </div>
                              <div className="flex shrink-0 gap-3">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditDisenoId(d.id);
                                    setError(null);
                                  }}
                                  className="text-sm font-medium text-[var(--accent)]"
                                >
                                  Editar
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmacion({
                                      tipo: "diseno",
                                      id: d.id,
                                      nombre: `${d.numeroParte} · ${d.descripcion}`,
                                      cotizaciones: d.cotizaciones.length,
                                    })
                                  }
                                  className="text-sm font-medium text-red-700"
                                >
                                  Eliminar
                                </button>
                              </div>
                            </div>

                            {d.cotizaciones.length === 0 ? (
                              <p className="mt-1.5 text-xs font-medium text-amber-700">
                                Sin cotización
                              </p>
                            ) : (
                              <ul className="mt-1.5 grid gap-1">
                                {d.cotizaciones.map((c) => (
                                  <li
                                    key={c.id}
                                    className="rounded-md bg-[var(--surface)] px-2 py-1.5 text-xs"
                                  >
                                    <span className="font-semibold text-[var(--ink)]">
                                      {c.proveedor}
                                    </span>
                                    {" · "}
                                    <span className="font-medium">{money(c.precio)}</span>
                                    {c.tipoPrecio ? (
                                      <span className="text-[var(--muted)]">
                                        {" "}
                                        ({labelTipoPrecio(c.tipoPrecio)})
                                      </span>
                                    ) : null}
                                    {c.notas ? (
                                      <span className="text-[var(--muted)]"> · {c.notas}</span>
                                    ) : null}
                                    {c.justificacionCambio ? (
                                      <span className="text-[var(--muted)]">
                                        {" "}
                                        · Justificación: {c.justificacionCambio}
                                      </span>
                                    ) : null}
                                    <span className="text-[var(--muted)]">
                                      {" "}
                                      · Cargada:{" "}
                                      {format(toDate(c.fechaRegistro), "dd MMM yyyy", {
                                        locale: es,
                                      })}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </>
                        ) : (
                          <form
                            className="grid gap-2"
                            onSubmit={(e) => {
                              e.preventDefault();
                              setError(null);
                              const formData = new FormData(e.currentTarget);
                              startTransition(async () => {
                                const result = await updateDisenoAction(formData);
                                if (result && "error" in result && result.error) {
                                  setError(result.error);
                                  return;
                                }
                                setEditDisenoId(null);
                                router.refresh();
                              });
                            }}
                          >
                            <input type="hidden" name="disenoId" value={d.id} />
                            <div className="grid gap-2 sm:grid-cols-3">
                              <input
                                name="numeroParte"
                                defaultValue={d.numeroParte}
                                required
                                placeholder="N.º parte"
                                className="rounded-md border border-[var(--line)] px-2.5 py-1.5"
                              />
                              <input
                                name="descripcion"
                                defaultValue={d.descripcion}
                                required
                                placeholder="Descripción"
                                className="rounded-md border border-[var(--line)] px-2.5 py-1.5"
                              />
                              <select
                                name="tipoMaterial"
                                defaultValue={d.tipoMaterial}
                                required
                                className="rounded-md border border-[var(--line)] px-2.5 py-1.5"
                              >
                                {TIPOS_MATERIAL.map((t) => (
                                  <option key={t.id} value={t.id}>
                                    {t.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="grid gap-2 sm:grid-cols-3">
                              <input
                                name="material"
                                defaultValue={d.material}
                                required
                                placeholder="Material"
                                className="rounded-md border border-[var(--line)] px-2.5 py-1.5"
                              />
                              <input
                                name="materialOpcional"
                                defaultValue={d.materialOpcional ?? ""}
                                placeholder="2.º material (opcional)"
                                className="rounded-md border border-[var(--line)] px-2.5 py-1.5"
                              />
                              <input
                                name="medidas"
                                defaultValue={d.medidas}
                                required
                                placeholder="Medidas"
                                className="rounded-md border border-[var(--line)] px-2.5 py-1.5"
                              />
                            </div>
                            <label className="grid gap-1 text-xs text-[var(--muted)]">
                              <span>Cambiar dibujo (opcional)</span>
                              <input
                                type="file"
                                name="dibujo"
                                accept=".pdf,.png,.jpg,.jpeg,.webp,.dwg,.dxf,.svg"
                                className="text-sm"
                              />
                            </label>
                            <div className="flex gap-2">
                              <button
                                type="submit"
                                disabled={pending}
                                className="rounded-md bg-[var(--accent)] px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
                              >
                                {pending ? "Guardando…" : "Guardar diseño"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditDisenoId(null)}
                                className="rounded-md border border-[var(--line)] px-3 py-1.5 text-sm"
                              >
                                Cancelar
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    );
                  })}
                </div>

                {error && (
                  <p className="mt-2 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                    {error}
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}

      <ConfirmDialog
        abierto={confirmacion !== null}
        procesando={eliminando}
        textoConfirmar={
          confirmacion?.tipo === "proyecto"
            ? "Sí, eliminar proyecto"
            : "Sí, eliminar diseño"
        }
        titulo={
          confirmacion?.tipo === "proyecto"
            ? "Eliminar proyecto"
            : "Eliminar diseño"
        }
        mensaje={
          confirmacion
            ? `¿Seguro que quieres eliminar ${confirmacion.tipo === "proyecto" ? "el proyecto" : "el diseño"} "${confirmacion.nombre}"?`
            : ""
        }
        detalle={
          confirmacion?.tipo === "proyecto"
            ? `Se eliminarán también sus ${confirmacion.disenos} diseño${confirmacion.disenos === 1 ? "" : "s"} y todas sus cotizaciones.`
            : confirmacion && confirmacion.cotizaciones > 0
              ? `Se eliminarán también sus ${confirmacion.cotizaciones} cotización${confirmacion.cotizaciones === 1 ? "" : "es"}.`
              : undefined
        }
        onConfirmar={ejecutarEliminacion}
        onCancelar={() => setConfirmacion(null)}
      />
    </div>
  );
}
