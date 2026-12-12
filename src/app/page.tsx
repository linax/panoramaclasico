import { Agenda } from "@/components/agenda";
import { ClosingSubscribe } from "@/components/closing-subscribe";
import { Hero } from "@/components/hero";
import { TripBlock } from "@/components/trip-block";
import { groupAgenda, type AgendaGroups } from "@/lib/concerts/agenda";
import { demoConcerts, demoConcertsEnabled } from "@/lib/concerts/demo";
import { getAgendaConcerts } from "@/lib/concerts/queries";

// KTD6: las paginas publicas se renderizan en cada visita, sin cache.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  let groups: AgendaGroups = { week: [], soon: [], trips: [] };
  let failed = false;
  try {
    groups = groupAgenda(demoConcertsEnabled() ? demoConcerts() : await getAgendaConcerts());
  } catch (error) {
    console.error(error);
    failed = true;
  }

  return (
    <main>
      <Hero />
      <Agenda concerts={groups.week} soon={groups.soon} failed={failed} />
      <TripBlock trips={groups.trips} />
      <ClosingSubscribe />
    </main>
  );
}
