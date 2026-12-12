import { DETAIL_LABEL, FEATURED_LABEL, GROUP_LABELS, TICKETS_LABEL, TRAVEL_LABEL, type Draft } from "./build-draft";

/** Texto plano del borrador: respaldo cuando el pegado con formato no sale bien. */
export function renderDraftText(draft: Draft): string {
  const lines: string[] = [draft.title, "", draft.intro, ""];
  draft.items.forEach((item, index) => {
    if (draft.showGroups && item.group !== draft.items[index - 1]?.group) {
      lines.push(GROUP_LABELS[item.group].toUpperCase(), "");
    }
    if (item.featured) lines.push(`★ ${FEATURED_LABEL.toUpperCase()}`);
    lines.push(item.artist);
    lines.push(item.summary);
    lines.push(`${item.when} · ${item.venue}`);
    if (item.travelTime) lines.push(`${TRAVEL_LABEL}: ${item.travelTime}`);
    lines.push(`${DETAIL_LABEL}: ${item.pageUrl}`);
    if (item.ticketsUrl) lines.push(`${TICKETS_LABEL}: ${item.ticketsUrl}`);
    lines.push("");
  });
  lines.push(`Todos los conciertos: ${draft.allConcertsUrl}`);
  return lines.join("\n");
}
