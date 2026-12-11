"use server";

import { redirect } from "next/navigation";
import { siteUrl } from "@/lib/env";
import { createServiceClient } from "@/lib/supabase/admin";
import { createSessionClient } from "@/lib/supabase/server";
import { normalizeEmail } from "@/lib/subscribers/subscribe";

export type LoginState = { status: "idle" | "sent" | "invalid"; message: string };

// El mismo mensaje para cualquier correo, autorizado o no, para no revelar quien administra (KTD3).
const SENT_MESSAGE =
  "Si ese correo tiene acceso, te enviamos un enlace de entrada. Revisa tu bandeja (y la carpeta de spam). El enlace vence en una hora.";

export async function requestLoginLink(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: "invalid", message: "Escribe tu correo completo, con la forma nombre@ejemplo.com." };
  }

  try {
    const { data } = await createServiceClient().from("admins").select("email").eq("email", email).maybeSingle();
    if (data) {
      const supabase = await createSessionClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: false, emailRedirectTo: `${siteUrl()}/auth/confirm` },
      });
      if (error) console.error("No se pudo enviar el enlace de entrada:", error.message);
    }
  } catch (error) {
    console.error("Fallo al pedir el enlace de entrada:", error);
  }
  return { status: "sent", message: SENT_MESSAGE };
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
