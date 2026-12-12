import { WEEK_MIN, groupOf, sortAgenda, type AgendaGroup } from "@/lib/concerts/agenda";
import { localityLabel, type Concert } from "@/lib/concerts/types";
import { formatConcertWhen, formatDateRange } from "@/lib/concerts/week-window";

export const FEATURED_LABEL = "Recomendado de la semana";
export const TICKETS_LABEL = "Entradas e información";
export const DETAIL_LABEL = "Ver detalle";
export const TRAVEL_LABEL = "Desde Valdivia";
export const GROUP_LABELS: Record<AgendaGroup, string> = {
  week: "Esta semana",
  soon: "Pronto",
  trip: "Vale el viaje",
};

/** Maximo recomendado de conciertos por edicion (R12 del plan base). */
const EDITION_MAX = 6;

export type DraftItem = {
  artist: string;
  summary: string;
  when: string;
  venue: string;
  featured: boolean;
  pageUrl: string;
  ticketsUrl: string | null;
  group: AgendaGroup;
  /** Solo en eventos "Vale el viaje". */
  travelTime: string | null;
};

export type Draft = {
  title: string;
  intro: string;
  items: DraftItem[];
  /** Verdadero cuando hay algo ademas de la semana: solo entonces se rotulan los grupos (R10). */
  showGroups: boolean;
  allConcertsUrl: string;
};

/**
 * Arma el contenido de la edicion como datos: la semana (recomendado primero), "Pronto" y "Vale el viaje".
 * El grupo sale solo de la fecha y del marcador, asi una seleccion manual no pierde conciertos (ampliacion KTD6).
 */
export function buildDraft(concerts: readonly Concert[], siteUrl: string, now: Date = new Date()): Draft {
  const base = siteUrl.replace(/\/$/, "");
  const byGroup: Record<AgendaGroup, Concert[]> = { week: [], soon: [], trip: [] };
  for (const concert of concerts) byGroup[groupOf(concert, now)].push(concert);
  const byDate = (a: Concert, b: Concert) => a.startsAt.getTime() - b.startsAt.getTime();
  const ordered: { group: AgendaGroup; concert: Concert }[] = [
    ...sortAgenda(byGroup.week).map((concert) => ({ group: "week" as const, concert })),
    ...byGroup.soon.sort(byDate).map((concert) => ({ group: "soon" as const, concert })),
    ...byGroup.trip.sort(byDate).map((concert) => ({ group: "trip" as const, concert })),
  ];

  return {
    title: "Conciertos de la semana en Valdivia",
    intro: "Esto es lo que se viene esta semana en Valdivia.",
    showGroups: byGroup.soon.length > 0 || byGroup.trip.length > 0,
    items: ordered.map(({ group, concert }) => {
      const locality = localityLabel(concert);
      const when = formatDateRange(concert.startsAt, concert.endsOn);
      return {
        artist: concert.artist,
        summary: concert.summary,
        when: group === "trip" ? `${when.charAt(0).toUpperCase()}${when.slice(1)}` : formatConcertWhen(concert.startsAt),
        venue: locality ? `${concert.venue} · ${locality}` : concert.venue,
        featured: concert.isFeatured,
        pageUrl: `${base}/conciertos/${concert.slug}`,
        ticketsUrl: concert.linkUrl,
        group,
        travelTime: group === "trip" ? concert.travelTime : null,
      };
    }),
    allConcertsUrl: `${base}/#agenda`,
  };
}

/** Aviso (sin impedir generar el borrador) cuando la edicion se sale del rango objetivo de R12. */
export function editionSizeWarning(count: number): string | null {
  if (count === 0) return "Elige al menos un concierto para armar el borrador.";
  if (count < WEEK_MIN || count > EDITION_MAX) {
    return `Esta edición tiene ${count} ${count === 1 ? "concierto" : "conciertos"}. Lo ideal es entre ${WEEK_MIN} y ${EDITION_MAX}.`;
  }
  return null;
}
