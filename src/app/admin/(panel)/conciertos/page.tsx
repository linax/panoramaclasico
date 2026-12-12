import Link from "next/link";
import { getAllConcerts } from "@/lib/concerts/queries";
import { localityLabel, type Concert } from "@/lib/concerts/types";
import { formatConcertDay, formatConcertTime, hasEnded, hasPassed } from "@/lib/concerts/week-window";

function Row({ concert }: { concert: Concert }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-card p-4">
      <div>
        <p className="text-lg font-semibold">
          {concert.artist}
          {concert.isFeatured && (
            <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-base font-semibold text-white">Recomendado</span>
          )}
          {concert.isWorthTrip && (
            <span className="ml-2 rounded-full border border-accent px-2 py-0.5 text-base font-semibold text-accent">
              Vale el viaje
            </span>
          )}
        </p>
        <p className="text-base text-muted">
          <span className="capitalize">{formatConcertDay(concert.startsAt)}</span>, {formatConcertTime(concert.startsAt)} h
          · {concert.venue}
          {localityLabel(concert) && ` · ${localityLabel(concert)}`}
        </p>
      </div>
      <Link
        href={`/admin/conciertos/${concert.id}`}
        className="inline-flex min-h-11 items-center rounded-lg border border-accent px-4 text-base font-semibold text-accent"
      >
        Editar<span className="sr-only"> {concert.artist}</span>
      </Link>
    </li>
  );
}

export default async function AdminConcertsPage({
  searchParams,
}: {
  searchParams: Promise<{ guardado?: string; borrado?: string }>;
}) {
  const { guardado, borrado } = await searchParams;
  let concerts: Concert[] = [];
  let failed = false;
  try {
    concerts = await getAllConcerts();
  } catch (error) {
    console.error(error);
    failed = true;
  }
  // Un evento "Vale el viaje" sigue vigente hasta su ultimo dia (R7).
  const isPast = (c: Concert) => (c.isWorthTrip ? hasEnded(c.startsAt, c.endsOn) : hasPassed(c.startsAt));
  const upcoming = concerts.filter((c) => !isPast(c));
  const past = concerts.filter(isPast).reverse();

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">Conciertos</h1>
        <Link
          href="/admin/conciertos/nuevo"
          className="inline-flex min-h-12 items-center rounded-lg bg-accent px-6 text-base font-semibold text-white hover:bg-accent-dark"
        >
          Agregar concierto
        </Link>
      </div>

      {guardado && (
        <p role="status" className="mt-4 rounded-lg border border-[#14532d] bg-white px-4 py-3 text-base text-[#14532d]">
          Guardado. El cambio ya se ve en el sitio.
        </p>
      )}
      {borrado && (
        <p role="status" className="mt-4 rounded-lg border border-[#14532d] bg-white px-4 py-3 text-base text-[#14532d]">
          Concierto eliminado.
        </p>
      )}
      {failed && (
        <p role="alert" className="mt-4 rounded-lg border border-[#9b1c1c] bg-white px-4 py-3 text-base text-[#9b1c1c]">
          No pudimos cargar los conciertos. Recarga la página en unos minutos.
        </p>
      )}

      <h2 className="mt-8 text-2xl font-semibold">Próximos</h2>
      {upcoming.length === 0 ? (
        <p className="mt-2 text-lg text-muted">No hay conciertos próximos.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {upcoming.map((c) => (
            <Row key={c.id} concert={c} />
          ))}
        </ul>
      )}

      <h2 className="mt-10 text-2xl font-semibold">Pasados</h2>
      {past.length === 0 ? (
        <p className="mt-2 text-lg text-muted">Aún no hay conciertos pasados.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {past.map((c) => (
            <Row key={c.id} concert={c} />
          ))}
        </ul>
      )}
    </main>
  );
}
