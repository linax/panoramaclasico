"use client";

import { useActionState } from "react";
import { requestLoginLink, type LoginState } from "@/lib/admin/actions";

const initial: LoginState = { status: "idle", message: "" };

export function LoginForm({ linkError }: { linkError: boolean }) {
  const [state, formAction, pending] = useActionState(requestLoginLink, initial);

  if (state.status === "sent") {
    return (
      <p role="status" className="rounded-2xl border border-line bg-card p-6 text-lg">
        {state.message}
      </p>
    );
  }

  return (
    <form action={formAction} noValidate>
      {linkError && (
        <p role="alert" className="mb-4 rounded-lg border border-[#9b1c1c] bg-white px-4 py-3 text-base text-[#9b1c1c]">
          Ese enlace venció o ya se usó. Pide uno nuevo aquí abajo.
        </p>
      )}
      <label htmlFor="admin-email" className="block text-base font-semibold">
        Correo de administración
      </label>
      <input
        id="admin-email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        required
        aria-describedby="admin-email-status"
        className="mt-2 min-h-12 w-full rounded-lg border border-[#8a7d70] bg-white px-4 text-base"
      />
      <button
        type="submit"
        disabled={pending}
        className="mt-4 min-h-12 rounded-lg bg-accent px-6 text-base font-semibold text-white hover:bg-accent-dark disabled:cursor-wait disabled:opacity-70"
      >
        {pending ? "Enviando…" : "Enviarme el enlace"}
      </button>
      <p id="admin-email-status" role="status" aria-live="polite" className="mt-3 text-base text-[#9b1c1c]">
        {state.status === "invalid" ? state.message : ""}
      </p>
    </form>
  );
}
