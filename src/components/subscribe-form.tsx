"use client";

import { useActionState } from "react";
import { subscribeAction } from "@/lib/subscribers/actions";
import type { SubscribeState } from "@/lib/subscribers/subscribe";

const initialState: SubscribeState = { status: "idle", message: "" };

type Props = {
  /** Identificador unico: la portada tiene dos formularios (hero y cierre). */
  id: string;
  buttonLabel?: string;
};

export function SubscribeForm({ id, buttonLabel = "Quiero recibirlo" }: Props) {
  const [state, formAction, pending] = useActionState(subscribeAction, initialState);
  const done = state.status === "success";
  const statusId = `${id}-status`;

  return (
    <form action={formAction} noValidate className="w-full" data-testid={`subscribe-${id}`}>
      {!done && (
        <>
          <label htmlFor={`${id}-email`} className="block text-base font-semibold">
            Tu correo
          </label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <input
              id={`${id}-email`}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="nombre@ejemplo.com"
              required
              aria-describedby={`${id}-consent ${statusId}`}
              aria-invalid={state.status === "error"}
              className="min-h-12 w-full rounded-lg border border-[#8a7d70] bg-white px-4 text-base text-ink placeholder:text-muted"
            />
            {/* Campo trampa: las personas no lo ven ni lo llenan. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label htmlFor={`${id}-website`}>No llenar este campo</label>
              <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>
            <button
              type="submit"
              disabled={pending}
              className="min-h-12 shrink-0 rounded-lg bg-accent px-6 text-base font-semibold text-white hover:bg-accent-dark disabled:cursor-wait disabled:opacity-70"
            >
              {pending ? "Enviando…" : buttonLabel}
            </button>
          </div>
          <p id={`${id}-consent`} className="mt-3 text-base text-muted">
            Al suscribirte aceptas recibir un correo semanal con los conciertos. Puedes darte de baja cuando quieras.
          </p>
        </>
      )}
      <p
        id={statusId}
        role="status"
        aria-live="polite"
        className={`mt-3 text-base font-medium ${state.status === "error" ? "text-[#9b1c1c]" : "text-[#14532d]"}`}
      >
        {state.message}
      </p>
    </form>
  );
}
