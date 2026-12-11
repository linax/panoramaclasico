import { DETAIL_LABEL, FEATURED_LABEL, TICKETS_LABEL, type Draft } from "./build-draft";

/** Texto plano del borrador: respaldo cuando el pegado con formato no sale bien. */
export function renderDraftText(draft: Draft): string {
  const lines: string[] = [draft.title, "", draft.intro, ""];
  for (const item of draft.items) {
    if (item.featured) lines.push(`★ ${FEATURED_LABEL.toUpperCase()}`);
    lines.push(item.artist);
    lines.push(item.summary);
    lines.push(`${item.when} · ${item.venue}`);
    lines.push(`${DETAIL_LABEL}: ${item.pageUrl}`);
    if (item.ticketsUrl) lines.push(`${TICKETS_LABEL}: ${item.ticketsUrl}`);
    lines.push("");
  }
  lines.push(`Todos los conciertos: ${draft.allConcertsUrl}`);
  return lines.join("\n");
}
