import Link from "next/link";
import type { Concert } from "@/lib/concerts/types";
import { formatConcertDay, formatConcertTime } from "@/lib/concerts/week-window";

export function ConcertCard({ concert }: { concert: Concert }) {
  return (
    <article
      className={`rounded-2xl border bg-card p-6 shadow-sm ${concert.isFeatured ? "border-accent ring-2 ring-accent" : "border-line"}`}
      data-testid="concert-card"
      data-featured={concert.isFeatured}
    >
      {concert.isFeatured && (
        <p className="mb-3 inline-block rounded-full bg-accent px-3 py-1 text-base font-semibold text-white">
          Recomendado de la semana
        </p>
      )}
      <h3 className="text-2xl font-semibold">
        <Link href={`/conciertos/${concert.slug}`} className="hover:underline">
          {concert.artist}
        </Link>
      </h3>
      <p className="mt-2 text-lg">{concert.summary}</p>
      <dl className="mt-4 space-y-1 text-lg">
        <div className="flex gap-2">
          <dt className="sr-only">Cuándo</dt>
          <dd>
            <time dateTime={concert.startsAt.toISOString()} className="font-semibold capitalize">
              {formatConcertDay(concert.startsAt)}
            </time>
            , {formatConcertTime(concert.startsAt)} h
          </dd>
        </div>
        <div className="flex gap-2">
          <dt className="sr-only">Dónde</dt>
          <dd>{concert.venue}</dd>
        </div>
      </dl>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          href={`/conciertos/${concert.slug}`}
          className="inline-flex min-h-11 items-center rounded-lg border border-accent px-5 text-base font-semibold text-accent hover:bg-paper"
        >
          Ver detalle
        </Link>
        {concert.linkUrl && (
          <a
            href={concert.linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-lg bg-accent px-5 text-base font-semibold text-white hover:bg-accent-dark"
          >
            Entradas e información<span className="sr-only"> (se abre en otra pestaña)</span>
          </a>
        )}
      </div>
    </article>
  );
}
