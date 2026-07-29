"use client";

import { useState, useTransition } from "react";
import { loginAction } from "@/app/actions";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_#dceee9,_#f3f1ec_55%)] px-4">
      <div className="w-full max-w-md rounded-2xl border border-[var(--line)] bg-white p-8 shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
          Teysa
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight">
          Cotizaciones
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Ingresa con tu usuario de Ventas, Compras o Materiales.
        </p>

        <form
          className="mt-8 grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            setError(null);
            startTransition(async () => {
              const result = await loginAction(formData);
              if (result?.error) setError(result.error);
            });
          }}
        >
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium">Usuario</span>
            <input
              name="username"
              autoComplete="username"
              required
              className="rounded-md border border-[var(--line)] px-3 py-2.5 outline-none focus:border-[var(--accent)]"
              placeholder="ventas / compras / materiales"
            />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium">Contraseña</span>
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="rounded-md border border-[var(--line)] px-3 py-2.5 outline-none focus:border-[var(--accent)]"
              placeholder="••••"
            />
          </label>

          {error && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="mt-2 rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-dark)] disabled:opacity-60"
          >
            {pending ? "Entrando…" : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  );
}
