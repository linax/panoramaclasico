import type { Concert } from "./types";
import { eventEndsAt, getSoonWindow, getWeekWindow } from "./week-window";

/** Con menos conciertos que esto en la semana, la agenda suma el grupo "Pronto" (ampliacion R9, KTD6). */
export const WEEK_MIN = 4;

export type AgendaGroup = "week" | "soon" | "trip";

/** Orden de la agenda: el recomendado primero y despues por fecha. */
export function sortAgenda(concerts: readonly Concert[]): Concert[] {
  return [...concerts].sort((a, b) => {
    if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
    return a.startsAt.getTime() - b.startsAt.getTime();
  });
}

/**
 * Grupo de un concierto segun su marcador y su fecha, sin la regla de `WEEK_MIN`.
 * Lo que cae fuera de las dos ventanas se trata como "week" para no perderlo en una seleccion manual.
 */
export function groupOf(concert: Concert, now: Date = new Date()): AgendaGroup {
  if (concert.isWorthTrip) return "trip";
  const { start, end } = getSoonWindow(now);
  return concert.startsAt >= start && concert.startsAt < end ? "soon" : "week";
}

export type AgendaGroups = { week: Concert[]; soon: Concert[]; trips: Concert[] };

/**
 * Reparte los conciertos para la portada y la seleccion por defecto del borrador (ampliacion KTD6):
 * "week" son los 7 dias desde hoy, "soon" los 7 siguientes y solo si la semana tiene menos de `WEEK_MIN`,
 * y "trips" los eventos "Vale el viaje" que aun no terminan, el mas cercano primero.
 */
export function groupAgenda(concerts: readonly Concert[], now: Date = new Date()): AgendaGroups {
  const week = getWeekWindow(now);
  const weekConcerts: Concert[] = [];
  const soonConcerts: Concert[] = [];
  const trips: Concert[] = [];
  for (const concert of concerts) {
    if (concert.isWorthTrip) {
      if (eventEndsAt(concert.startsAt, concert.endsOn) > now) trips.push(concert);
    } else if (concert.startsAt >= week.start && concert.startsAt < week.end) {
      weekConcerts.push(concert);
    } else if (groupOf(concert, now) === "soon") {
      soonConcerts.push(concert);
    }
  }
  const byDate = (a: Concert, b: Concert) => a.startsAt.getTime() - b.startsAt.getTime();
  return {
    week: sortAgenda(weekConcerts),
    soon: weekConcerts.length < WEEK_MIN ? soonConcerts.sort(byDate) : [],
    trips: trips.sort(byDate),
  };
}
