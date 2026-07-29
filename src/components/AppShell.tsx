import { logoutAction } from "@/app/actions";
import type { SessionUser } from "@/lib/auth";

const rolLabel: Record<string, string> = {
  VENTAS: "Ventas",
  COMPRAS: "Compras",
  MATERIALES: "Materiales",
};

export function AppShell({
  user,
  title,
  children,
}: {
  user: SessionUser;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[var(--surface)] text-[var(--ink)]">
      <header className="border-b border-[var(--line)] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
              Teysa Cotizaciones
            </p>
            <h1 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
              {title}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right text-sm">
              <p className="text-[var(--muted)]">{rolLabel[user.rol]}</p>
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm font-medium transition hover:bg-[var(--surface)]"
              >
                Salir
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
