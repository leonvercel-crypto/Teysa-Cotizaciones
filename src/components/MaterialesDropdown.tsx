"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  materiales: Array<{ value: string; label: string }>;
  seleccionados: string[];
  name?: string;
};

/** Menú desplegable para seleccionar uno o más materiales (solo Compras). */
export function MaterialesDropdown({
  materiales,
  seleccionados: iniciales,
  name = "material",
}: Props) {
  const [open, setOpen] = useState(false);
  const [seleccionados, setSeleccionados] = useState<string[]>(iniciales);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSeleccionados(iniciales);
  }, [iniciales]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const labels = materiales
    .filter((m) => seleccionados.includes(m.value))
    .map((m) => m.label);

  const resumen =
    labels.length === 0
      ? "Todos los materiales"
      : labels.length <= 2
        ? labels.join(", ")
        : `${labels.length} materiales`;

  function toggle(value: string) {
    setSeleccionados((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  }

  return (
    <div ref={rootRef} className="relative">
      {/* valores enviados en el form */}
      {seleccionados.map((v) => (
        <input key={v} type="hidden" name={name} value={v} />
      ))}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-2 rounded-md border border-[var(--line)] bg-white px-3 py-2 text-left text-sm"
      >
        <span className={labels.length ? "text-[var(--ink)]" : "text-[var(--muted)]"}>
          {resumen}
        </span>
        <span className="text-[var(--muted)]">{open ? "▴" : "▾"}</span>
      </button>

      {open && (
        <div className="absolute z-20 mt-1 max-h-56 w-full min-w-[220px] overflow-y-auto rounded-md border border-[var(--line)] bg-white p-2 shadow-lg">
          {materiales.length === 0 ? (
            <p className="px-2 py-1.5 text-sm text-[var(--muted)]">Sin materiales</p>
          ) : (
            <div className="grid gap-0.5">
              <button
                type="button"
                onClick={() => setSeleccionados([])}
                className="rounded px-2 py-1.5 text-left text-xs font-medium text-[var(--accent)] hover:bg-[var(--surface)]"
              >
                Limpiar selección
              </button>
              {materiales.map((m) => {
                const checked = seleccionados.includes(m.value);
                return (
                  <label
                    key={m.value}
                    className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-[var(--surface)]"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(m.value)}
                      className="size-4 accent-[var(--accent)]"
                    />
                    <span>{m.label}</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
