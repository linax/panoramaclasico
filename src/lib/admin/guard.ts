import "server-only";
import { redirect } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/admin";
import { createSessionClient } from "@/lib/supabase/server";

/** Devuelve el correo de la administradora si hay sesion y su correo esta en la tabla de administradores (KTD3). */
export async function getAdminEmail(): Promise<string | null> {
  const supabase = await createSessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return null;
  const email = user.email.trim().toLowerCase();
  const { data, error } = await createServiceClient().from("admins").select("email").eq("email", email).maybeSingle();
  if (error || !data) return null;
  return email;
}

/** Para paginas del panel: sin sesion de administracion, lleva a la entrada. */
export async function requireAdmin(): Promise<string> {
  const email = await getAdminEmail();
  if (!email) redirect("/admin/login");
  return email;
}

/** Para acciones de servidor y rutas: lanza si quien llama no es administradora. */
export async function assertAdmin() {
  const email = await getAdminEmail();
  if (!email) throw new Error("No autorizado");
  return { email, supabase: await createSessionClient() };
}
