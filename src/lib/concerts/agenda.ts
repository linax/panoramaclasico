import type { Concert } from "./types";

/** Orden de la agenda: el recomendado primero y despues por fecha. */
export function sortAgenda(concerts: readonly Concert[]): Concert[] {
  return [...concerts].sort((a, b) => {
    if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
    return a.startsAt.getTime() - b.startsAt.getTime();
  });
}
