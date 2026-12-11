"use client";

import { useActionState, useState } from "react";
import type { ConcertFormState } from "@/lib/concerts/actions";
import { SUMMARY_MAX } from "@/lib/concerts/schema";

export type ConcertFormValues = {
  artist: string;
  summary: string;
  startsAt: string;
  venue: string;
  linkUrl: string;
  isFeatured: boolean;
};

type Props = {
  action: (previous: ConcertFormState, formData: FormData) => Promise<ConcertFormState>;
  initial: ConcertFormValues;
  submitLabel: string;
};

const input = "mt-2 min-h-12 w-full rounded-lg border border-[#8a7d70] bg-white px-4 text-base";
const errorText = "mt-1 text-base font-medium text-[#9b1c1c]";

export function ConcertForm({ action, initial, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, {
    status: "idle",
    message: "",
    errors: {},
    values: {},
  } satisfies ConcertFormState);
  const [summary, setSummary] = useState(initial.summary);
  const errors = state.errors;

  return (
    <form action={formAction} noValidate className="max-w-2xl space-y-6" data-testid="concert-form">
      {state.status === "error" && state.message && (
        <p role="alert" className="rounded-lg border border-[#9b1c1c] bg-white px-4 py-3 text-base text-[#9b1c1c]">
          {state.message}
        </p>
      )}

      <div>
        <label htmlFor="artist" className="block text-base font-semibold">
          Artista o ensamble
        </label>
        <input
          id="artist"
          name="artist"
          type="text"
          defaultValue={state.values.artist ?? initial.artist}
          aria-invalid={Boolean(errors.artist)}
          aria-describedby={errors.artist ? "artist-error" : undefined}
          className={input}
        />
        {errors.artist && (
          <p id="artist-error" className={errorText}>
            {errors.artist}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="summary" className="block text-base font-semibold">
          Una o dos líneas sobre el concierto
        </label>
        <textarea
          id="summary"
          name="summary"
          rows={4}
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
          aria-invalid={Boolean(errors.summary)}
          aria-describedby={errors.summary ? "summary-error summary-count" : "summary-count"}
          className={`${input} py-3`}
        />
        <p id="summary-count" className={`mt-1 text-base ${summary.length > SUMMARY_MAX ? "font-medium text-[#9b1c1c]" : "text-muted"}`}>
          {summary.length} de {SUMMARY_MAX} caracteres
        </p>
        {errors.summary && (
          <p id="summary-error" className={errorText}>
            {errors.summary}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="startsAt" className="block text-base font-semibold">
          Día y hora (hora de Valdivia)
        </label>
        <input
          id="startsAt"
          name="startsAt"
          type="datetime-local"
          defaultValue={state.values.startsAt ?? initial.startsAt}
          aria-invalid={Boolean(errors.startsAt)}
          aria-describedby={errors.startsAt ? "startsAt-error" : undefined}
          className={input}
        />
        {errors.startsAt && (
          <p id="startsAt-error" className={errorText}>
            {errors.startsAt}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="venue" className="block text-base font-semibold">
          Lugar
        </label>
        <input
          id="venue"
          name="venue"
          type="text"
          defaultValue={state.values.venue ?? initial.venue}
          aria-invalid={Boolean(errors.venue)}
          aria-describedby={errors.venue ? "venue-error" : undefined}
          className={input}
        />
        {errors.venue && (
          <p id="venue-error" className={errorText}>
            {errors.venue}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="linkUrl" className="block text-base font-semibold">
          Enlace a entradas o más información (opcional)
        </label>
        <input
          id="linkUrl"
          name="linkUrl"
          type="url"
          inputMode="url"
          defaultValue={state.values.linkUrl ?? initial.linkUrl}
          aria-invalid={Boolean(errors.linkUrl)}
          aria-describedby={errors.linkUrl ? "linkUrl-error" : undefined}
          className={input}
        />
        {errors.linkUrl && (
          <p id="linkUrl-error" className={errorText}>
            {errors.linkUrl}
          </p>
        )}
      </div>

      <div className="flex items-start gap-3">
        <input
          id="isFeatured"
          name="isFeatured"
          type="checkbox"
          defaultChecked={state.values.isFeatured ? state.values.isFeatured === "on" : initial.isFeatured}
          className="mt-1 size-6"
        />
        <label htmlFor="isFeatured" className="text-base">
          <span className="font-semibold">Recomendado de la semana.</span>{" "}
          <span className="text-muted">Si ya hay otro recomendado, este lo reemplaza.</span>
        </label>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="min-h-12 rounded-lg bg-accent px-6 text-base font-semibold text-white hover:bg-accent-dark disabled:cursor-wait disabled:opacity-70"
      >
        {pending ? "Guardando…" : submitLabel}
      </button>
    </form>
  );
}
