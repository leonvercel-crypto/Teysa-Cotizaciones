"use client";

import { useState, useTransition } from "react";

type Props = {
  action: (formData: FormData) => Promise<{ error?: string; ok?: boolean } | void>;
  children: React.ReactNode;
  className?: string;
  onSuccess?: () => void;
};

export function ActionForm({ action, children, className, onSuccess }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const formData = new FormData(form);
        setError(null);
        setSuccess(false);
        startTransition(async () => {
          const result = await action(formData);
          if (result && "error" in result && result.error) {
            setError(result.error);
            return;
          }
          setSuccess(true);
          form.reset();
          onSuccess?.();
        });
      }}
    >
      {children}
      {error && (
        <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      {success && (
        <p className="mt-3 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          Guardado correctamente
        </p>
      )}
      {pending && (
        <p className="mt-2 text-sm text-[var(--muted)]">Guardando…</p>
      )}
    </form>
  );
}
