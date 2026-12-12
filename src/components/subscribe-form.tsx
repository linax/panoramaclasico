"use client";

import { useActionState } from "react";
import { subscribeAction } from "@/lib/subscribers/actions";
import type { SubscribeState } from "@/lib/subscribers/subscribe";

const initialState: SubscribeState = { status: "idle", message: "" };

type Props = {
  /** Identificador unico: una pagina puede tener mas de un formulario. */
  id: string;
  buttonLabel?: string;
};

/** Formulario de suscripcion para fondos oscuros. */
export function SubscribeForm({ id, buttonLabel = "Suscribirme gratis" }: Props) {
  const [state, formAction, pending] = useActionState(subscribeAction, initialState);
  const done = state.status === "success";
  const statusId = `${id}-status`;

  return (
    <form action={formAction} noValidate className="w-full" data-testid={`subscribe-${id}`}>
      {!done && (
        <>
          <label htmlFor={`${id}-email`} className="block text-base font-semibold text-cream">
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
              className="min-h-14 w-full rounded-sm border border-cream/30 bg-cream px-5 text-base text-ink placeholder:text-sepia/80"
            />
            {/* Campo trampa: las personas no lo ven ni lo llenan. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label htmlFor={`${id}-website`}>No llenar este campo</label>
              <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>
            <button
              type="submit"
              disabled={pending}
              className="min-h-14 shrink-0 rounded-sm bg-gold px-7 text-base font-semibold text-night transition-colors hover:bg-gold-bright disabled:cursor-wait disabled:opacity-70"
            >
              {pending ? "Enviando…" : buttonLabel}
            </button>
          </div>
          <p id={`${id}-consent`} className="mt-3 text-base text-haze">
            Un correo a la semana. Te das de baja cuando quieras.
          </p>
        </>
      )}
      <p
        id={statusId}
        role="status"
        aria-live="polite"
        className={`mt-3 text-lg font-medium ${state.status === "error" ? "text-[#ffb4a6]" : "text-gold-bright"}`}
      >
        {state.message}
      </p>
    </form>
  );
}
