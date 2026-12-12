import { NewsletterBuilder } from "@/components/admin/newsletter-builder";
import { groupAgenda } from "@/lib/concerts/agenda";
import { getAllConcerts } from "@/lib/concerts/queries";
import type { Concert } from "@/lib/concerts/types";
import { getWeekWindow, hasEnded } from "@/lib/concerts/week-window";
import { siteUrl } from "@/lib/env";

export default async function NewsletterPage() {
  const now = new Date();
  const { start } = getWeekWindow(now);
  let upcoming: Concert[] = [];
  let failed = false;
  try {
    // Un evento "Vale el viaje" ya empezado sigue siendo candidato hasta su ultimo dia (ampliacion KTD7).
    upcoming = (await getAllConcerts()).filter((c) =>
      c.isWorthTrip ? !hasEnded(c.startsAt, c.endsOn, now) : c.startsAt >= start,
    );
  } catch (error) {
    console.error(error);
    failed = true;
  }
  // La seleccion por defecto es la misma que muestra la portada (R10).
  const { week, soon, trips } = groupAgenda(upcoming, now);
  const defaultIds = [...week, ...soon, ...trips].map((c) => c.id);

  return (
    <main>
      <h1 className="text-3xl font-semibold">Borrador del newsletter</h1>
      <p className="mt-2 mb-8 text-lg text-muted">
        Elige los conciertos, copia el borrador y pégalo en tu herramienta de envío.
      </p>
      {failed ? (
        <p role="alert" className="rounded-lg border border-[#9b1c1c] bg-white px-4 py-3 text-base text-[#9b1c1c]">
          No pudimos cargar los conciertos. Recarga la página en unos minutos.
        </p>
      ) : (
        <NewsletterBuilder concerts={upcoming} defaultIds={defaultIds} siteUrl={siteUrl()} />
      )}
    </main>
  );
}
