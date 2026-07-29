"use client";

import { useMemo, useState, useTransition } from "react";
import { saveDisenoAction } from "@/app/actions";
import { TIPOS_MATERIAL, labelTipoMaterial, type TipoMaterialId } from "@/lib/materiales";

type SavedDiseno = {
  id: string;
  numeroParte: string;
  descripcion: string;
  tipoMaterial: string;
  material: string;
  materialOpcional: string | null;
  medidas: string;
};

type Draft = {
  numeroParte: string;
  descripcion: string;
  tipoMaterial: TipoMaterialId | "";
  material: string;
  materialOpcional: string;
  medidas: string;
  dibujo: File | null;
  mostrarMaterialOpcional: boolean;
};

const emptyDraft = (): Draft => ({
  numeroParte: "",
  descripcion: "",
  tipoMaterial: "",
  material: "",
  materialOpcional: "",
  medidas: "",
  dibujo: null,
  mostrarMaterialOpcional: false,
});

export function ProyectoDisenosForm() {
  const [abierto, setAbierto] = useState(false);
  const [cliente, setCliente] = useState("");
  const [proyecto, setProyecto] = useState("");
  const [proyectoId, setProyectoId] = useState<string | null>(null);
  const [saved, setSaved] = useState<SavedDiseno[]>([]);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [showEditor, setShowEditor] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const tipo = useMemo(
    () => TIPOS_MATERIAL.find((t) => t.id === draft.tipoMaterial),
    [draft.tipoMaterial]
  );

  const canSave = Boolean(
    cliente.trim() &&
      proyecto.trim() &&
      draft.numeroParte.trim() &&
      draft.descripcion.trim() &&
      draft.tipoMaterial &&
      draft.material.trim() &&
      draft.medidas.trim()
  );

  function resetSession() {
    setCliente("");
    setProyecto("");
    setProyectoId(null);
    setSaved([]);
    setDraft(emptyDraft());
    setShowEditor(true);
    setError(null);
    setAbierto(true);
  }

  function cerrarFormulario() {
    if (proyectoId) {
      setAbierto(false);
      return;
    }
    setAbierto(false);
    setCliente("");
    setProyecto("");
    setDraft(emptyDraft());
    setShowEditor(true);
    setError(null);
  }

  function saveCurrent() {
    setError(null);
    const formData = new FormData();
    if (proyectoId) formData.set("proyectoId", proyectoId);
    formData.set("cliente", cliente.trim());
    formData.set("proyecto", proyecto.trim());
    formData.set("numeroParte", draft.numeroParte.trim());
    formData.set("descripcion", draft.descripcion.trim());
    formData.set("tipoMaterial", draft.tipoMaterial);
    formData.set("material", draft.material.trim());
    formData.set(
      "materialOpcional",
      draft.mostrarMaterialOpcional ? draft.materialOpcional.trim() : ""
    );
    formData.set("medidas", draft.medidas.trim());
    if (draft.dibujo) formData.set("dibujo", draft.dibujo);

    startTransition(async () => {
      const result = await saveDisenoAction(formData);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      setProyectoId(result.proyectoId);
      setSaved((prev) => [...prev, result.diseno]);
      setDraft(emptyDraft());
      setShowEditor(false);
    });
  }

  return (
    <section className="rounded-xl border border-[var(--line)] bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold">Nuevo proyecto</h2>
          {abierto && (
            <p className="mt-0.5 text-sm text-[var(--muted)]">
              Guarda un diseño a la vez. Al guardar se contrae a un resumen.
            </p>
          )}
          {!abierto && proyectoId && (
            <p className="mt-0.5 text-sm text-[var(--muted)]">
              {cliente} · {proyecto} · {saved.length} diseño
              {saved.length === 1 ? "" : "s"} guardado
              {saved.length === 1 ? "" : "s"}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {proyectoId && abierto && (
            <button
              type="button"
              onClick={resetSession}
              className="rounded-md border border-[var(--line)] px-3 py-2 text-sm font-medium transition hover:bg-[var(--surface)]"
            >
              Otro proyecto
            </button>
          )}
          <button
            type="button"
            onClick={() => (abierto ? cerrarFormulario() : setAbierto(true))}
            className="rounded-md bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[var(--accent-dark)]"
          >
            {abierto ? "Cerrar" : "+ Agregar"}
          </button>
        </div>
      </div>

      {abierto && (
        <div className="border-t border-[var(--line)] px-4 py-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm">
              <span className="font-medium">Cliente</span>
              <input
                value={cliente}
                onChange={(e) => setCliente(e.target.value)}
                disabled={Boolean(proyectoId)}
                className="rounded-md border border-[var(--line)] px-3 py-2 outline-none focus:border-[var(--accent)] disabled:bg-[var(--surface)]"
                placeholder="Nombre del cliente"
              />
            </label>
            <label className="grid gap-1 text-sm">
              <span className="font-medium">Proyecto</span>
              <input
                value={proyecto}
                onChange={(e) => setProyecto(e.target.value)}
                disabled={Boolean(proyectoId)}
                className="rounded-md border border-[var(--line)] px-3 py-2 outline-none focus:border-[var(--accent)] disabled:bg-[var(--surface)]"
                placeholder="Nombre del proyecto"
              />
            </label>
          </div>

          {saved.length > 0 && (
            <div className="mt-4 grid gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                Diseños guardados ({saved.length})
              </p>
              {saved.map((d) => (
                <div
                  key={d.id}
                  className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm"
                >
                  <p className="font-medium leading-snug">
                    {d.numeroParte}
                    <span className="font-normal text-[var(--muted)]"> · {d.descripcion}</span>
                  </p>
                  <p className="mt-0.5 leading-snug text-[var(--muted)]">
                    <span className="text-[var(--ink)]">{d.material}</span>
                    {d.materialOpcional ? ` + ${d.materialOpcional}` : ""}
                    {" · "}
                    {labelTipoMaterial(d.tipoMaterial)}
                    {" · "}
                    <span className="text-[var(--ink)]">{d.medidas}</span>
                  </p>
                </div>
              ))}
            </div>
          )}

          {!showEditor ? (
            <button
              type="button"
              onClick={() => setShowEditor(true)}
              className="mt-4 rounded-md border border-[var(--accent)] bg-[var(--accent)]/10 px-3 py-2 text-sm font-semibold text-[var(--accent)]"
            >
              + Agregar diseño
            </button>
          ) : (
            <div className="mt-4 rounded-lg border border-[var(--line)] bg-[var(--surface)] p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold">
                  {saved.length === 0 ? "Primer diseño" : `Diseño ${saved.length + 1}`}
                </p>
                {saved.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(emptyDraft());
                      setShowEditor(false);
                      setError(null);
                    }}
                    className="text-xs text-[var(--muted)] hover:underline"
                  >
                    Cancelar
                  </button>
                )}
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                <input
                  value={draft.numeroParte}
                  onChange={(e) => setDraft((d) => ({ ...d, numeroParte: e.target.value }))}
                  className="rounded-md border border-[var(--line)] bg-white px-2.5 py-1.5 text-sm outline-none focus:border-[var(--accent)]"
                  placeholder="N.º parte"
                />
                <input
                  value={draft.descripcion}
                  onChange={(e) => setDraft((d) => ({ ...d, descripcion: e.target.value }))}
                  className="rounded-md border border-[var(--line)] bg-white px-2.5 py-1.5 text-sm outline-none focus:border-[var(--accent)]"
                  placeholder="Descripción"
                />
                <select
                  value={draft.tipoMaterial}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      tipoMaterial: e.target.value as TipoMaterialId | "",
                    }))
                  }
                  className="rounded-md border border-[var(--line)] bg-white px-2.5 py-1.5 text-sm outline-none focus:border-[var(--accent)]"
                >
                  <option value="" disabled>
                    Tipo de material…
                  </option>
                  {TIPOS_MATERIAL.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              {tipo && (
                <div className="mt-2 rounded-md border border-[var(--accent)]/25 bg-[var(--accent)]/5 px-3 py-2 text-xs">
                  <p className="font-semibold text-[var(--accent)]">
                    Medidas necesarias: {tipo.identificacion}
                  </p>
                  <p className="mt-0.5 text-[var(--muted)]">
                    {tipo.leyenda} Ejemplo: {tipo.ejemplo}
                  </p>
                </div>
              )}

              <div className="mt-2 grid gap-2 sm:grid-cols-12">
                <input
                  value={draft.material}
                  onChange={(e) => setDraft((d) => ({ ...d, material: e.target.value }))}
                  className="rounded-md border border-[var(--line)] bg-white px-2.5 py-1.5 text-sm outline-none focus:border-[var(--accent)] sm:col-span-3"
                  placeholder="Material"
                />
                <input
                  value={draft.medidas}
                  onChange={(e) => setDraft((d) => ({ ...d, medidas: e.target.value }))}
                  className="rounded-md border border-[var(--line)] bg-white px-2.5 py-1.5 text-sm outline-none focus:border-[var(--accent)] sm:col-span-4"
                  placeholder={tipo ? `Medidas (${tipo.identificacion})` : "Medidas"}
                />
                {draft.mostrarMaterialOpcional ? (
                  <input
                    value={draft.materialOpcional}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, materialOpcional: e.target.value }))
                    }
                    className="rounded-md border border-[var(--line)] bg-white px-2.5 py-1.5 text-sm outline-none focus:border-[var(--accent)] sm:col-span-2"
                    placeholder="2.º material"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({ ...d, mostrarMaterialOpcional: true }))
                    }
                    className="rounded-md border border-dashed border-[var(--line)] bg-white px-2 py-1.5 text-xs text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] sm:col-span-2"
                  >
                    + 2.º mat.
                  </button>
                )}
                <label className="flex cursor-pointer items-center justify-center rounded-md border border-dashed border-[var(--line)] bg-white px-2 py-1.5 text-xs text-[var(--muted)] hover:border-[var(--accent)] sm:col-span-1">
                  <span className="truncate">
                    {draft.dibujo ? draft.dibujo.name.slice(0, 10) + "…" : "Dibujo"}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.webp,.dwg,.dxf,.svg"
                    className="hidden"
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, dibujo: e.target.files?.[0] ?? null }))
                    }
                  />
                </label>
                <button
                  type="button"
                  disabled={pending || !canSave}
                  onClick={saveCurrent}
                  className="rounded-md bg-[var(--accent)] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[var(--accent-dark)] disabled:opacity-50 sm:col-span-2"
                >
                  {pending ? "…" : "Guardar"}
                </button>
              </div>
            </div>
          )}

          {error && (
            <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          )}
        </div>
      )}
    </section>
  );
}
