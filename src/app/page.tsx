import { Agenda } from "@/components/agenda";
import { Hero } from "@/components/hero";
import { SubscribeForm } from "@/components/subscribe-form";
import { sortAgenda } from "@/lib/concerts/agenda";
import { getWeekConcerts } from "@/lib/concerts/queries";
import type { Concert } from "@/lib/concerts/types";

// KTD6: las paginas publicas se renderizan en cada visita, sin cache.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  let concerts: Concert[] = [];
  let failed = false;
  try {
    concerts = sortAgenda(await getWeekConcerts());
  } catch (error) {
    console.error(error);
    failed = true;
  }

  return (
    <main>
      <Hero />
      <Agenda concerts={concerts} failed={failed} />
      <section aria-labelledby="closing-title" className="mx-auto mt-16 max-w-3xl px-5">
        <div className="rounded-2xl border border-line bg-card p-6 text-center shadow-sm md:p-10">
          <h2 id="closing-title" className="text-3xl font-semibold">
            No te pierdas ninguno
          </h2>
          <p className="mt-3 mb-6 text-lg">
            Deja tu correo y cada semana te contamos qué conciertos hay en Valdivia.
          </p>
          <div className="mx-auto max-w-xl text-left">
            <SubscribeForm id="cierre" />
          </div>
        </div>
      </section>
    </main>
  );
}
