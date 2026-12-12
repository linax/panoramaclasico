import type { Concert } from "@/lib/concerts/types";
import { formatWeekRange } from "@/lib/concerts/week-window";
import { ConcertCard, FeaturedConcert } from "./concert-card";

type Props = {
  concerts: Concert[];
  /** Verdadero cuando la lectura de datos fallo: se distingue de una semana sin conciertos. */
  failed?: boolean;
};

function countLabel(n: number): string {
  return n === 1 ? "1 concierto esta semana" : `${n} conciertos esta semana`;
}

export function Agenda({ concerts, failed = false }: Props) {
  const featured = concerts.find((c) => c.isFeatured);
  const rest = concerts.filter((c) => c !== featured);

  return (
    <section id="agenda" aria-labelledby="agenda-title" className="grain scroll-mt-6 bg-night text-cream">
      <div className="mx-auto max-w-6xl px-5 pt-6 pb-20 md:pb-28">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-cream/15 pb-6">
          <div>
            <p className="font-serif text-xl text-gold italic">El programa</p>
            <h2 id="agenda-title" className="mt-2 text-5xl md:text-6xl">
              {failed || concerts.length === 0 ? "Conciertos de esta semana" : countLabel(concerts.length)}
            </h2>
          </div>
          <p className="text-lg text-haze">Del {formatWeekRange()}, en Valdivia</p>
        </div>

        {failed ? (
          <p role="alert" className="mt-10 border border-cream/20 bg-night-soft p-8 text-xl">
            No pudimos cargar los conciertos en este momento. Inténtalo de nuevo en unos minutos.
          </p>
        ) : concerts.length === 0 ? (
          <div className="mt-10 border border-cream/20 bg-night-soft p-8">
            <p className="text-xl">
              Aún no hay conciertos publicados para esta semana.{" "}
              <a href="#suscribete" className="font-semibold text-gold underline decoration-1 underline-offset-4">
                Suscríbete
              </a>{" "}
              y te avisamos apenas haya novedades.
            </p>
          </div>
        ) : (
          <div className="mt-10">
            {featured && <FeaturedConcert concert={featured} />}
            {rest.length > 0 && (
              <ul className={`space-y-8 ${featured ? "mt-12" : ""}`}>
                {rest.map((concert, i) => (
                  <li key={concert.id}>
                    <ConcertCard concert={concert} index={i + 1} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
