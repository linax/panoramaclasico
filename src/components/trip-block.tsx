import Link from "next/link";
import type { Concert } from "@/lib/concerts/types";
import { formatDateRange } from "@/lib/concerts/week-window";

/** Nota para quien decide viajar (ampliación KTD8). */
export const TRIP_CONFIRM_NOTE = "Confirma la fecha y las entradas en el enlace del organizador antes de viajar.";

function TripCard({ concert }: { concert: Concert }) {
  return (
    <article className="flex w-full flex-col bg-night p-6 ring-1 ring-gold/30 sm:p-8" data-testid="trip-card">
      <p className="text-base font-semibold tracking-[0.14em] text-gold uppercase">
        <time dateTime={concert.startsAt.toISOString()}>{formatDateRange(concert.startsAt, concert.endsOn)}</time>
      </p>
      <h3 className="mt-3 text-3xl md:text-4xl">
        <Link href={`/conciertos/${concert.slug}`} className="hover:underline hover:decoration-gold hover:decoration-1">
          {concert.artist}
        </Link>
      </h3>
      <p className="mt-3 text-lg text-cream/90">
        {concert.cityName}
        {concert.travelTime && (
          <>
            <span aria-hidden="true"> · </span>
            <span className="sr-only">. </span>
            Desde Valdivia: {concert.travelTime}
          </>
        )}
      </p>
      <p className="mt-4 text-lg text-cream/85">{concert.summary}</p>
      <p className="mt-4 text-base text-haze italic">{TRIP_CONFIRM_NOTE}</p>
      <div className="mt-auto flex flex-wrap gap-3 pt-6">
        {concert.linkUrl && (
          <a
            href={concert.linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-2 rounded-sm bg-gold px-5 text-base font-semibold text-night hover:bg-gold-bright"
          >
            Más información <span aria-hidden="true">↗</span>
            <span className="sr-only"> sobre {concert.artist} (se abre en otra pestaña)</span>
          </a>
        )}
        <Link
          href={`/conciertos/${concert.slug}`}
          className="inline-flex min-h-12 items-center rounded-sm border border-cream/60 px-5 text-base font-semibold text-cream hover:bg-cream hover:text-night"
        >
          Ver detalle<span className="sr-only"> de {concert.artist}</span>
        </Link>
      </div>
    </article>
  );
}

/** Eventos de ciudades cercanas que valen el viaje. No dibuja nada si no hay ninguno (R5). */
export function TripBlock({ trips }: { trips: Concert[] }) {
  if (trips.length === 0) return null;
  return (
    <section id="vale-el-viaje" aria-labelledby="trip-title" className="grain scroll-mt-6 border-t border-gold/20 bg-night-soft text-cream">
      <div className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        <p className="font-serif text-xl text-gold italic">Fuera de Los Ríos</p>
        <h2 id="trip-title" className="mt-2 text-5xl md:text-6xl">
          Vale el viaje
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-haze">
          Algunos eventos de ciudades cercanas que conviene planear con tiempo.
        </p>
        <ul className="mt-10 grid gap-8 lg:grid-cols-2">
          {trips.map((concert) => (
            <li key={concert.id} className="flex">
              <TripCard concert={concert} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
