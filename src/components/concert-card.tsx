import Image from "next/image";
import Link from "next/link";
import featuredImage from "../../public/images/recomendado-violonchelo.jpg";
import { localityLabel, type Concert } from "@/lib/concerts/types";
import { formatConcertTime, formatDateBlock } from "@/lib/concerts/week-window";

/** Lugar del concierto, con la localidad cuando no es Valdivia (R1). */
function venueLine(concert: Concert): string {
  const locality = localityLabel(concert);
  return locality ? `${concert.venue} · ${locality}` : concert.venue;
}

function Actions({ concert, onDark = false }: { concert: Concert; onDark?: boolean }) {
  return (
    <div className="mt-6 flex flex-wrap gap-3">
      <Link
        href={`/conciertos/${concert.slug}`}
        className={`inline-flex min-h-12 items-center rounded-sm border px-5 text-base font-semibold ${
          onDark ? "border-cream/60 text-cream hover:bg-cream hover:text-night" : "border-ink text-ink hover:bg-ink hover:text-cream"
        }`}
      >
        Ver detalle<span className="sr-only"> de {concert.artist}</span>
      </Link>
      {concert.linkUrl && (
        <a
          href={concert.linkUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex min-h-12 items-center gap-2 rounded-sm px-5 text-base font-semibold ${
            onDark ? "bg-gold text-night hover:bg-gold-bright" : "bg-velvet text-cream hover:bg-velvet-deep"
          }`}
        >
          Entradas e información <span aria-hidden="true">↗</span>
          <span className="sr-only"> (se abre en otra pestaña)</span>
        </a>
      )}
    </div>
  );
}

/** Concierto recomendado: un cartel con foto a dos tonos. */
export function FeaturedConcert({ concert }: { concert: Concert }) {
  const { weekday, day, month } = formatDateBlock(concert.startsAt);
  return (
    <article
      className="grid overflow-hidden bg-velvet-deep text-cream ring-1 ring-gold/30 md:grid-cols-5"
      data-testid="concert-card"
      data-featured="true"
    >
      <div className="duotone relative aspect-[16/10] md:col-span-2 md:aspect-auto">
        <Image src={featuredImage} alt="" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" placeholder="blur" />
      </div>
      <div className="relative p-6 sm:p-8 md:col-span-3 md:p-12">
        <p className="inline-block -rotate-2 border-2 border-gold px-3 py-1 font-serif text-base whitespace-nowrap text-gold italic sm:text-lg">
          ★ Recomendado de la semana
        </p>
        <time dateTime={concert.startsAt.toISOString()} className="mt-6 flex items-end gap-3 leading-none">
          <span className="font-serif text-7xl text-gold">{day}</span>
          <span className="pb-1.5 text-base font-semibold tracking-[0.18em] uppercase">
            {weekday} · {month}
            <span className="mt-1.5 block tracking-normal text-haze normal-case">{formatConcertTime(concert.startsAt)} h</span>
          </span>
        </time>
        <h3 className="mt-6 text-4xl md:text-5xl">
          <Link href={`/conciertos/${concert.slug}`} className="hover:underline hover:decoration-gold hover:decoration-1">
            {concert.artist}
          </Link>
        </h3>
        <p className="mt-4 text-xl text-cream/90">{concert.summary}</p>
        <p className="mt-3 text-lg text-haze">{venueLine(concert)}</p>
        <Actions concert={concert} onDark />
      </div>
    </article>
  );
}

/** Concierto de la semana, como una entrada troquelada. */
export function ConcertCard({ concert, index }: { concert: Concert; index: number }) {
  const { weekday, day, month } = formatDateBlock(concert.startsAt);
  return (
    <article className="ticket on-light flex bg-cream text-ink" data-testid="concert-card" data-featured="false">
      <time
        dateTime={concert.startsAt.toISOString()}
        className="flex w-[5.5rem] shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-ink/25 py-6 text-center leading-none sm:w-32"
      >
        <span className="text-sm font-bold tracking-[0.2em] text-velvet uppercase">{weekday}</span>
        <span className="mt-2 font-serif text-5xl sm:text-6xl">{day}</span>
        <span className="mt-2 text-base font-medium text-sepia">{month}</span>
      </time>
      <div className="min-w-0 flex-1 p-5 sm:p-8">
        <p aria-hidden="true" className="text-sm font-semibold tracking-[0.12em] text-sepia uppercase sm:tracking-[0.2em]">
          <span className="hidden sm:inline">Entrada </span>Nº {String(index).padStart(2, "0")} · {formatConcertTime(concert.startsAt)} h
        </p>
        <h3 className="mt-2 text-3xl md:text-4xl">
          <Link href={`/conciertos/${concert.slug}`} className="hover:underline hover:decoration-1">
            {concert.artist}
          </Link>
        </h3>
        <p className="mt-3 text-lg text-ink/85">{concert.summary}</p>
        <p className="mt-2 text-lg text-sepia">
          <span className="sr-only">{formatConcertTime(concert.startsAt)} h · </span>
          {venueLine(concert)}
        </p>
        <Actions concert={concert} />
      </div>
    </article>
  );
}
