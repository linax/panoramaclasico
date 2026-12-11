import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin/guard";
import { signOut } from "@/lib/admin/actions";

export const metadata: Metadata = { title: "Administración", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const email = await requireAdmin();
  const link = "inline-flex min-h-11 items-center px-2 text-base font-semibold text-accent underline underline-offset-4";
  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      <nav aria-label="Administración" className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line pb-4">
        <Link href="/admin" className={link}>
          Inicio
        </Link>
        <Link href="/admin/conciertos" className={link}>
          Conciertos
        </Link>
        <Link href="/admin/newsletter" className={link}>
          Newsletter
        </Link>
        <span className="ml-auto text-base text-muted">{email}</span>
        <form action={signOut}>
          <button type="submit" className="min-h-11 rounded-lg border border-accent px-4 text-base font-semibold text-accent">
            Salir
          </button>
        </form>
      </nav>
      <div className="pt-8">{children}</div>
    </div>
  );
}
