import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SubscribeForm } from "@/components/subscribe-form";
import { getConcertBySlug } from "@/lib/concerts/queries";
import type { Concert } from "@/lib/concerts/types";
import { formatConcertDay, formatConcertTime, hasPassed } from "@/lib/concerts/week-window";

export const dynamic = "force-dynamic";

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
      <main className="mx-auto max-w-3xl px-5 py-12">
        <p role="alert" className="rounded-2xl border border-line bg-card p-6 text-lg">
          No pudimos cargar este concierto en este momento. Inténtalo de nuevo en unos minutos.
        </p>
        <p className="mt-6">
          <Link href="/#agenda" className="text-lg font-semibold text-accent underline underline-offset-4">
            Volver a la agenda
          </Link>
        </p>
      </main>
    );
  }
  if (!concert) notFound();

  const past = hasPassed(concert.startsAt);

  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <p>
        <Link href="/#agenda" className="inline-flex min-h-11 items-center text-lg font-semibold text-accent underline underline-offset-4">
          ← Volver a la agenda
        </Link>
      </p>

      <article className="mt-4">
        {concert.isFeatured && !past && (
          <p className="mb-3 inline-block rounded-full bg-accent px-3 py-1 text-base font-semibold text-white">
            Recomendado de la semana
          </p>
        )}
        <h1 className="text-4xl font-semibold">{concert.artist}</h1>
        {past && (
          <p role="note" className="mt-4 rounded-lg border border-line bg-[#f1e9dd] px-4 py-3 text-lg font-medium">
            Este concierto ya se realizó.
          </p>
        )}
        <p className="mt-5 text-xl">{concert.summary}</p>
        <dl className="mt-6 space-y-2 text-xl">
          <div>
            <dt className="text-base font-semibold text-muted">Cuándo</dt>
            <dd>
              <time dateTime={concert.startsAt.toISOString()} className="capitalize">
                {formatConcertDay(concert.startsAt)}
              </time>
              , {formatConcertTime(concert.startsAt)} h
            </dd>
          </div>
          <div>
            <dt className="text-base font-semibold text-muted">Dónde</dt>
            <dd>{concert.venue}</dd>
          </div>
        </dl>
        {concert.linkUrl && !past && (
          <p className="mt-8">
            <a
              href={concert.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center rounded-lg bg-accent px-6 text-lg font-semibold text-white hover:bg-accent-dark"
            >
              Entradas e información<span className="sr-only"> (se abre en otra pestaña)</span>
            </a>
          </p>
        )}
      </article>

      <section aria-labelledby="ficha-subscribe" className="mt-12 rounded-2xl border border-line bg-card p-6 shadow-sm">
        <h2 id="ficha-subscribe" className="text-2xl font-semibold">
          {past ? "Entérate del próximo" : "Recibe más conciertos como este"}
        </h2>
        <p className="mt-2 mb-5 text-lg">Un correo semanal con los conciertos de Valdivia.</p>
        <SubscribeForm id="ficha" />
      </section>
    </main>
  );
}
