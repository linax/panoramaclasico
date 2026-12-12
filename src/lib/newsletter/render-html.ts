import { DETAIL_LABEL, FEATURED_LABEL, GROUP_LABELS, TICKETS_LABEL, TRAVEL_LABEL, type Draft } from "./build-draft";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** HTML con estilos en linea, pensado para copiar y pegar en una herramienta de envio. Todo el contenido va escapado. */
export function renderDraftHtml(draft: Draft): string {
  const items = draft.items
    .map((item, index) => {
      const itemTag = draft.showGroups ? "h3" : "h2";
      const heading =
        draft.showGroups && item.group !== draft.items[index - 1]?.group
          ? `<h2 style="margin:32px 0 16px;font-size:22px;border-bottom:1px solid #d9cdb8;">${escapeHtml(GROUP_LABELS[item.group])}</h2>`
          : "";
      const travel = item.travelTime
        ? `<p style="margin:0 0 6px;">${escapeHtml(TRAVEL_LABEL)}: ${escapeHtml(item.travelTime)}</p>`
        : "";
      const featured = item.featured
        ? `<p style="margin:0 0 6px;font-weight:bold;color:#7a1f2b;">★ ${escapeHtml(FEATURED_LABEL)}</p>`
        : "";
      const tickets = item.ticketsUrl
        ? ` · <a href="${escapeHtml(item.ticketsUrl)}">${escapeHtml(TICKETS_LABEL)}</a>`
        : "";
      return [
        heading,
        `<div style="margin:0 0 28px;${item.featured ? "padding:12px;border-left:4px solid #7a1f2b;" : ""}">`,
        featured,
        `<${itemTag} style="margin:0 0 6px;font-size:20px;">${escapeHtml(item.artist)}</${itemTag}>`,
        `<p style="margin:0 0 6px;">${escapeHtml(item.summary)}</p>`,
        `<p style="margin:0 0 6px;"><strong>${escapeHtml(item.when)}</strong> · ${escapeHtml(item.venue)}</p>`,
        travel,
        `<p style="margin:0;"><a href="${escapeHtml(item.pageUrl)}">${escapeHtml(DETAIL_LABEL)}</a>${tickets}</p>`,
        `</div>`,
      ].join("");
    })
    .join("");

  return [
    `<h1 style="font-size:24px;">${escapeHtml(draft.title)}</h1>`,
    `<p>${escapeHtml(draft.intro)}</p>`,
    items,
    `<p><a href="${escapeHtml(draft.allConcertsUrl)}">Todos los conciertos</a></p>`,
  ].join("");
}
