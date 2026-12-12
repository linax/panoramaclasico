import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SubscribeForm } from "@/components/subscribe-form";
import { getConcertBySlug } from "@/lib/concerts/queries";
import { TRIP_CONFIRM_NOTE } from "@/components/trip-block";
import { localityLabel, type Concert } from "@/lib/concerts/types";
import {
  formatConcertDay,
  formatConcertTime,
  formatDateBlock,
  formatDateRange,
  hasEnded,
  hasPassed,
} from "@/lib/concerts/week-window";

export const dynamic = "force-dynamic";

function capitalizeFirst(text: string): string {
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  try {
    const concert = await getConcertBySlug(slug);
    if (!concert) return { title: "Concierto no encontrado" };
    return { title: concert.artist, description: concert.summary };
  } catch {
    return { title: "Concierto" };
  }
}

export default async function ConcertPage({ params }: Params) {
  const { slug } = await params;

  let concert: Concert | null;
  try {
    concert = await getConcertBySlug(slug);
  } catch (error) {
    console.error(error);
    return (
      <main className="grain bg-night px-5 py-16 text-cream">
        <p role="alert" className="mx-auto max-w-3xl border border-cream/20 bg-night-soft p-6 text-lg">
          No pudimos cargar este concierto en este momento. Inténtalo de nuevo en unos minutos.
        </p>
        <p className="mx-auto mt-6 max-w-3xl">
          <Link href="/#agenda" className="text-lg font-semibold text-gold underline underline-offset-4">
            Volver a la agenda
          </Link>
        </p>
      </main>
    );
  }
  if (!concert) notFound();

  // Un evento "Vale el viaje" termina al acabar su ultimo dia, no cuando empieza (R7).
  const past = concert.isWorthTrip ? hasEnded(concert.startsAt, concert.endsOn) : hasPassed(concert.startsAt);
  const locality = localityLabel(concert);
  const { weekday, day, month } = formatDateBlock(concert.startsAt);

  return (
    <main className="grain bg-night text-cream">
      <div className="mx-auto max-w-3xl px-5 pt-8 pb-20">
        <p>
          <Link
            href="/#agenda"
            className="inline-flex min-h-11 items-center text-lg font-semibold text-gold underline decoration-1 underline-offset-[6px]"
          >
            ← Volver a la agenda
          </Link>
        </p>

        <article className="mt-8">
          {concert.isFeatured && !concert.isWorthTrip && !past && (
            <p className="mb-6 inline-block -rotate-2 border-2 border-gold px-3 py-1 font-serif text-lg text-gold italic">
              ★ Recomendado de la semana
            </p>
          )}
          <h1 className="text-5xl md:text-7xl">{concert.artist}</h1>
          {past && (
            <p role="note" className="mt-6 border-l-4 border-gold bg-night-soft px-5 py-4 text-lg font-medium">
              {concert.isWorthTrip ? "Este evento ya terminó." : "Este concierto ya se realizó."}
            </p>
          )}
          <p className="mt-6 text-2xl text-cream/90">{concert.summary}</p>

          <div className="ticket on-light mt-10 flex bg-cream text-ink">
            <div className="flex w-[5.5rem] shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-ink/25 py-6 text-center leading-none sm:w-32">
              <span className="text-sm font-bold tracking-[0.2em] text-velvet uppercase">{weekday}</span>
              <span className="mt-2 font-serif text-5xl sm:text-6xl">{day}</span>
              <span className="mt-2 text-base font-medium text-sepia">{month}</span>
            </div>
            <dl className="min-w-0 flex-1 space-y-4 p-5 text-xl sm:p-8">
              <div>
                <dt className="text-sm font-semibold tracking-[0.2em] text-sepia uppercase">Cuándo</dt>
                <dd className="mt-1">
                  {concert.isWorthTrip ? (
                    <time dateTime={concert.startsAt.toISOString()}>
                      {capitalizeFirst(formatDateRange(concert.startsAt, concert.endsOn))}
                    </time>
                  ) : (
                    <>
                      <time dateTime={concert.startsAt.toISOString()} className="capitalize">
                        {formatConcertDay(concert.startsAt)}
                      </time>
                      , {formatConcertTime(concert.startsAt)} h
                    </>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-semibold tracking-[0.2em] text-sepia uppercase">Dónde</dt>
                <dd className="mt-1">{locality ? `${concert.venue} · ${locality}` : concert.venue}</dd>
              </div>
              {concert.isWorthTrip && concert.travelTime && (
                <div>
                  <dt className="text-sm font-semibold tracking-[0.2em] text-sepia uppercase">Desde Valdivia</dt>
                  <dd className="mt-1">{concert.travelTime}</dd>
                </div>
              )}
            </dl>
          </div>

          {concert.isWorthTrip && !past && <p className="mt-6 text-lg text-haze italic">{TRIP_CONFIRM_NOTE}</p>}

          {concert.linkUrl && !past && (
            <p className="mt-8">
              <a
                href={concert.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-14 items-center gap-2 rounded-sm bg-gold px-7 text-lg font-semibold text-night hover:bg-gold-bright"
              >
                Entradas e información <span aria-hidden="true">↗</span>
                <span className="sr-only"> (se abre en otra pestaña)</span>
              </a>
            </p>
          )}
        </article>

        <section aria-labelledby="ficha-subscribe" className="mt-16 border-t border-cream/15 pt-10">
          <h2 id="ficha-subscribe" className="text-4xl">
            {past ? "Entérate del próximo" : "Recibe más conciertos como este"}
          </h2>
          <p className="mt-3 mb-6 text-lg text-haze">Un correo semanal con los conciertos de Valdivia.</p>
          <SubscribeForm id="ficha" />
        </section>
      </div>
    </main>
  );
}
