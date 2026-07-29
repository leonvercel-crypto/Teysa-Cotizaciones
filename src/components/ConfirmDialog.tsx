"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export function ConfirmDialog({
  abierto,
  titulo,
  mensaje,
  detalle,
  textoConfirmar = "Sí, eliminar",
  textoCancelar = "Cancelar",
  procesando = false,
  onConfirmar,
  onCancelar,
}: {
  abierto: boolean;
  titulo: string;
  mensaje: string;
  detalle?: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  procesando?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!abierto) return;

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !procesando) onCancelar();
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [abierto, procesando, onCancelar]);

  if (!abierto || !mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        backgroundColor: "rgba(0, 0, 0, 0.45)",
      }}
      onClick={() => {
        if (!procesando) onCancelar();
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "28rem",
          border: "3px solid #0f6b5c",
          borderRadius: "0.75rem",
          backgroundColor: "#ffffff",
          padding: "1.25rem",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.35)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <p
          id="confirm-dialog-title"
          style={{
            margin: 0,
            fontSize: "1rem",
            fontWeight: 600,
            color: "var(--ink)",
          }}
        >
          {titulo}
        </p>
        <p
          style={{
            margin: "0.5rem 0 0",
            fontSize: "0.875rem",
            lineHeight: 1.5,
            color: "var(--ink)",
          }}
        >
          {mensaje}
        </p>
        {detalle && (
          <p
            style={{
              margin: "0.5rem 0 0",
              borderRadius: "0.375rem",
              background: "#fef3f2",
              padding: "0.5rem 0.75rem",
              fontSize: "0.75rem",
              lineHeight: 1.5,
              color: "#b42318",
            }}
          >
            {detalle}
          </p>
        )}
        <p
          style={{
            margin: "0.75rem 0 0",
            fontSize: "0.75rem",
            color: "var(--muted)",
          }}
        >
          Esta acción no se puede deshacer.
        </p>
        <div
          style={{
            marginTop: "1.25rem",
            display: "flex",
            justifyContent: "flex-end",
            gap: "0.5rem",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            onClick={onCancelar}
            disabled={procesando}
            style={{
              border: "1px solid #d9d5cc",
              borderRadius: "0.375rem",
              backgroundColor: "#ffffff",
              color: "#1c2430",
              padding: "0.625rem 1rem",
              fontSize: "0.875rem",
              fontWeight: 500,
              cursor: procesando ? "not-allowed" : "pointer",
              opacity: procesando ? 0.5 : 1,
            }}
          >
            {textoCancelar}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onConfirmar();
            }}
            disabled={procesando}
            style={{
              border: "1px solid #8f1d14",
              borderRadius: "0.375rem",
              backgroundColor: "#b42318",
              color: "#ffffff",
              padding: "0.625rem 1rem",
              fontSize: "0.875rem",
              fontWeight: 700,
              cursor: procesando ? "not-allowed" : "pointer",
              opacity: procesando ? 0.5 : 1,
            }}
          >
            {procesando ? "Eliminando…" : textoConfirmar}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
