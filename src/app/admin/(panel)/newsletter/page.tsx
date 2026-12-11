import { NewsletterBuilder } from "@/components/admin/newsletter-builder";
import { getAllConcerts } from "@/lib/concerts/queries";
import { getWeekWindow } from "@/lib/concerts/week-window";
import { siteUrl } from "@/lib/env";

export default async function NewsletterPage() {
  const { start, end } = getWeekWindow();
  let upcoming: Awaited<ReturnType<typeof getAllConcerts>> = [];
  let failed = false;
  try {
    upcoming = (await getAllConcerts()).filter((c) => c.startsAt >= start);
  } catch (error) {
    console.error(error);
    failed = true;
  }
  const defaultIds = upcoming.filter((c) => c.startsAt < end).map((c) => c.id);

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
