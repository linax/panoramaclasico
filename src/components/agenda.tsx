import type { Concert } from "@/lib/concerts/types";
import { ConcertCard } from "./concert-card";

type Props = {
  concerts: Concert[];
  /** Verdadero cuando la lectura de datos fallo: se distingue de una semana sin conciertos. */
  failed?: boolean;
};

export function Agenda({ concerts, failed = false }: Props) {
  return (
    <section id="agenda" aria-labelledby="agenda-title" className="mx-auto max-w-5xl scroll-mt-4 px-5 pt-12">
      <h2 id="agenda-title" className="text-3xl font-semibold">
        Conciertos de esta semana
      </h2>
      <p className="mt-2 text-lg text-muted">Los próximos 7 días en Valdivia.</p>

      {failed ? (
        <p role="alert" className="mt-8 rounded-2xl border border-line bg-card p-6 text-lg">
          No pudimos cargar los conciertos en este momento. Inténtalo de nuevo en unos minutos.
        </p>
      ) : concerts.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-line bg-card p-6 text-lg">
          Aún no hay conciertos publicados para esta semana. Suscríbete más abajo y te avisamos apenas haya novedades.
        </p>
      ) : (
        <ul className="mt-8 grid gap-6 md:grid-cols-2">
          {concerts.map((concert) => (
            <li key={concert.id}>
              <ConcertCard concert={concert} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
