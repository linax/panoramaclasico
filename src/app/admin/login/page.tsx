import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Entrar al panel", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="mx-auto max-w-lg px-5 py-12">
      <h1 className="text-3xl font-semibold">Panel de administración</h1>
      <p className="mt-3 mb-8 text-lg">Escribe tu correo y te enviamos un enlace para entrar. No necesitas contraseña.</p>
      <LoginForm linkError={error === "enlace"} />
    </main>
  );
}
