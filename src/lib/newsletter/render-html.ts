import { DETAIL_LABEL, FEATURED_LABEL, TICKETS_LABEL, type Draft } from "./build-draft";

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
    .map((item) => {
      const featured = item.featured
        ? `<p style="margin:0 0 6px;font-weight:bold;color:#7a1f2b;">★ ${escapeHtml(FEATURED_LABEL)}</p>`
        : "";
      const tickets = item.ticketsUrl
        ? ` · <a href="${escapeHtml(item.ticketsUrl)}">${escapeHtml(TICKETS_LABEL)}</a>`
        : "";
      return [
        `<div style="margin:0 0 28px;${item.featured ? "padding:12px;border-left:4px solid #7a1f2b;" : ""}">`,
        featured,
        `<h2 style="margin:0 0 6px;font-size:20px;">${escapeHtml(item.artist)}</h2>`,
        `<p style="margin:0 0 6px;">${escapeHtml(item.summary)}</p>`,
        `<p style="margin:0 0 6px;"><strong>${escapeHtml(item.when)}</strong> · ${escapeHtml(item.venue)}</p>`,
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
