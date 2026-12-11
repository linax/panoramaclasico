import { sortAgenda } from "@/lib/concerts/agenda";
import type { Concert } from "@/lib/concerts/types";
import { formatConcertWhen } from "@/lib/concerts/week-window";

export const FEATURED_LABEL = "Recomendado de la semana";
export const TICKETS_LABEL = "Entradas e información";
export const DETAIL_LABEL = "Ver detalle";

export type DraftItem = {
  artist: string;
  summary: string;
  when: string;
  venue: string;
  featured: boolean;
  pageUrl: string;
  ticketsUrl: string | null;
};

export type Draft = {
  title: string;
  intro: string;
  items: DraftItem[];
  allConcertsUrl: string;
};

/** Arma el contenido de la edicion como datos: el recomendado primero y despues por fecha (KTD8). */
export function buildDraft(concerts: readonly Concert[], siteUrl: string): Draft {
  const base = siteUrl.replace(/\/$/, "");
  return {
    title: "Conciertos de la semana en Valdivia",
    intro: "Esto es lo que se viene esta semana en Valdivia.",
    items: sortAgenda(concerts).map((concert) => ({
      artist: concert.artist,
      summary: concert.summary,
      when: formatConcertWhen(concert.startsAt),
      venue: concert.venue,
      featured: concert.isFeatured,
      pageUrl: `${base}/conciertos/${concert.slug}`,
      ticketsUrl: concert.linkUrl,
    })),
    allConcertsUrl: `${base}/#agenda`,
  };
}

/** Aviso (sin impedir generar el borrador) cuando la edicion se sale del rango objetivo de R12. */
export function editionSizeWarning(count: number): string | null {
  if (count === 0) return "Elige al menos un concierto para armar el borrador.";
  if (count < 4 || count > 6) {
    return `Esta edición tiene ${count} ${count === 1 ? "concierto" : "conciertos"}. Lo ideal es entre 4 y 6.`;
  }
  return null;
}
