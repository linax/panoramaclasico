"use client";

import { useActionState, useState } from "react";
import type { ConcertFormState } from "@/lib/concerts/actions";
import { OTHER_CITY, SUMMARY_MAX, TRAVEL_TIME_MAX } from "@/lib/concerts/schema";
import { HOME_CITY_SLUG } from "@/lib/concerts/types";

export type ConcertFormValues = {
  artist: string;
  summary: string;
  startsAt: string;
  venue: string;
  linkUrl: string;
  isFeatured: boolean;
  citySlug: string;
  isWorthTrip: boolean;
  /** "AAAA-MM-DD" o vacio. */
  endsOn: string;
  travelTime: string;
};

export type CityOption = { slug: string; name: string };

type Props = {
  cities: CityOption[];
  action: (previous: ConcertFormState, formData: FormData) => Promise<ConcertFormState>;
  initial: ConcertFormValues;
  submitLabel: string;
};

const input = "mt-2 min-h-12 w-full rounded-lg border border-[#8a7d70] bg-white px-4 text-base";
const errorText = "mt-1 text-base font-medium text-[#9b1c1c]";

export function ConcertForm({ action, cities, initial, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, {
    status: "idle",
    message: "",
    errors: {},
    values: {},
  } satisfies ConcertFormState);
  const [summary, setSummary] = useState(initial.summary);
  const [citySlug, setCitySlug] = useState(initial.citySlug);
  const [isWorthTrip, setIsWorthTrip] = useState(initial.isWorthTrip);
  const [isFeatured, setIsFeatured] = useState(initial.isFeatured);
  const errors = state.errors;
  // React 19 resetea el <form> al terminar la accion. Las casillas y la lista son controladas y su valor por defecto
  // se fija al montar, asi que se remonta el formulario cuando cambia lo enviado para que vuelvan con la eleccion.
  const formKey = JSON.stringify(state.values);

  // Un evento "Vale el viaje" no es recomendado y su localidad se elige a proposito, no queda en Valdivia por descuido.
  function toggleTrip(checked: boolean) {
    setIsWorthTrip(checked);
    if (checked) {
      setIsFeatured(false);
      if (citySlug === HOME_CITY_SLUG) setCitySlug("");
    }
  }

  return (
    <form key={formKey} action={formAction} noValidate className="max-w-2xl space-y-6" data-testid="concert-form">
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

      <div className="flex items-start gap-3">
        <input
          id="isWorthTrip"
          name="isWorthTrip"
          type="checkbox"
          checked={isWorthTrip}
          onChange={(event) => toggleTrip(event.target.checked)}
          className="mt-1 size-6"
        />
        <label htmlFor="isWorthTrip" className="text-base">
          <span className="font-semibold">Vale el viaje.</span>{" "}
          <span className="text-muted">Para un evento fuera de Valdivia y de Los Ríos, como un festival en Frutillar.</span>
        </label>
      </div>

      <div>
        <label htmlFor="citySlug" className="block text-base font-semibold">
          Localidad
        </label>
        <select
          id="citySlug"
          name="citySlug"
          value={citySlug}
          onChange={(event) => setCitySlug(event.target.value)}
          aria-invalid={Boolean(errors.city)}
          aria-describedby={errors.city ? "city-error" : undefined}
          className={input}
        >
          <option value="">Elige la localidad</option>
          {cities.map((city) => (
            <option key={city.slug} value={city.slug}>
              {city.name}
            </option>
          ))}
          <option value={OTHER_CITY}>Otra localidad…</option>
        </select>
        {citySlug === OTHER_CITY && (
          <div className="mt-3">
            <label htmlFor="newCity" className="block text-base font-semibold">
              Nombre de la localidad
            </label>
            <input
              id="newCity"
              name="newCity"
              type="text"
              defaultValue={state.values.newCity ?? ""}
              aria-invalid={Boolean(errors.city)}
              aria-describedby={errors.city ? "city-error" : undefined}
              className={input}
            />
          </div>
        )}
        {errors.city && (
          <p id="city-error" className={errorText}>
            {errors.city}
          </p>
        )}
      </div>

      <div aria-live="polite" className="space-y-6">
        {isWorthTrip && (
          <>
            <div>
              <label htmlFor="travelTime" className="block text-base font-semibold">
                Tiempo de viaje desde Valdivia
              </label>
              <input
                id="travelTime"
                name="travelTime"
                type="text"
                maxLength={TRAVEL_TIME_MAX}
                placeholder="2 h 30 min en auto"
                defaultValue={state.values.travelTime ?? initial.travelTime}
                aria-invalid={Boolean(errors.travelTime)}
                aria-describedby={errors.travelTime ? "travelTime-error" : undefined}
                className={input}
              />
              {errors.travelTime && (
                <p id="travelTime-error" className={errorText}>
                  {errors.travelTime}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="endsOn" className="block text-base font-semibold">
                Último día, si dura varios días (opcional)
              </label>
              <input
                id="endsOn"
                name="endsOn"
                type="date"
                defaultValue={state.values.endsOn ?? initial.endsOn}
                aria-invalid={Boolean(errors.endsOn)}
                aria-describedby={errors.endsOn ? "endsOn-error" : undefined}
                className={input}
              />
              {errors.endsOn && (
                <p id="endsOn-error" className={errorText}>
                  {errors.endsOn}
                </p>
              )}
            </div>
          </>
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

      {!isWorthTrip && (
        <div className="flex items-start gap-3">
          <input
            id="isFeatured"
            name="isFeatured"
            type="checkbox"
            checked={isFeatured}
            onChange={(event) => setIsFeatured(event.target.checked)}
            aria-describedby={errors.isFeatured ? "isFeatured-error" : undefined}
            className="mt-1 size-6"
          />
          <label htmlFor="isFeatured" className="text-base">
            <span className="font-semibold">Recomendado de la semana.</span>{" "}
            <span className="text-muted">Si ya hay otro recomendado, este lo reemplaza.</span>
          </label>
        </div>
      )}
      {errors.isFeatured && (
        <p id="isFeatured-error" className={errorText}>
          {errors.isFeatured}
        </p>
      )}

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
