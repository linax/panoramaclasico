import { Agenda } from "@/components/agenda";
import { ClosingSubscribe } from "@/components/closing-subscribe";
import { Hero } from "@/components/hero";
import { sortAgenda } from "@/lib/concerts/agenda";
import { demoConcerts, demoConcertsEnabled } from "@/lib/concerts/demo";
import { getWeekConcerts } from "@/lib/concerts/queries";
import type { Concert } from "@/lib/concerts/types";

// KTD6: las paginas publicas se renderizan en cada visita, sin cache.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  let concerts: Concert[] = [];
  let failed = false;
  try {
    concerts = sortAgenda(demoConcertsEnabled() ? demoConcerts() : await getWeekConcerts());
  } catch (error) {
    console.error(error);
    failed = true;
  }

  return (
    <main>
      <Hero />
      <Agenda concerts={concerts} failed={failed} />
      <ClosingSubscribe />
    </main>
  );
}
