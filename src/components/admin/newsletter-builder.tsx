"use client";

import { useMemo, useState } from "react";
import { groupOf } from "@/lib/concerts/agenda";
import { localityLabel, type Concert } from "@/lib/concerts/types";
import { formatConcertWhen, formatDateRange } from "@/lib/concerts/week-window";
import { GROUP_LABELS, buildDraft, editionSizeWarning } from "@/lib/newsletter/build-draft";
import { renderDraftHtml } from "@/lib/newsletter/render-html";
import { renderDraftText } from "@/lib/newsletter/render-text";

type Props = {
  concerts: Concert[];
  defaultIds: string[];
  siteUrl: string;
};

export function NewsletterBuilder({ concerts, defaultIds, siteUrl }: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set(defaultIds));
  const [copyMessage, setCopyMessage] = useState("");
  const [now] = useState(() => new Date());

  const chosen = useMemo(() => concerts.filter((c) => selected.has(c.id)), [concerts, selected]);
  const draft = useMemo(() => buildDraft(chosen, siteUrl, now), [chosen, siteUrl, now]);
  const html = useMemo(() => renderDraftHtml(draft), [draft]);
  const text = useMemo(() => renderDraftText(draft), [draft]);
  // El aviso cuenta la semana y "Pronto"; los eventos "Vale el viaje" son un extra (ampliacion R10).
  const warning = editionSizeWarning(chosen.filter((c) => !c.isWorthTrip).length);

  function toggle(id: string) {
    setCopyMessage("");
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function copy() {
    try {
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
        await navigator.clipboard.write([
          new ClipboardItem({
            "text/html": new Blob([html], { type: "text/html" }),
            "text/plain": new Blob([text], { type: "text/plain" }),
          }),
        ]);
      } else {
        await navigator.clipboard.writeText(text);
      }
      setCopyMessage("Copiado. Ya puedes pegarlo en tu herramienta de envío.");
    } catch {
      setCopyMessage("No se pudo copiar automáticamente. Selecciona el texto plano de abajo y cópialo a mano.");
    }
  }

  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="text-xl font-semibold">Conciertos de esta edición</legend>
        <p className="mt-1 text-base text-muted">
          Se proponen los mismos que muestra el sitio: la semana, &quot;Pronto&quot; si hay pocos y los eventos &quot;Vale el viaje&quot;.
          Puedes quitar o agregar.
        </p>
        {concerts.length === 0 ? (
          <p className="mt-4 text-lg">No hay conciertos próximos. Agrega alguno primero.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {concerts.map((concert) => (
              <li key={concert.id} className="flex items-start gap-3 rounded-xl border border-line bg-card p-3">
                <input
                  id={`pick-${concert.id}`}
                  type="checkbox"
                  checked={selected.has(concert.id)}
                  onChange={() => toggle(concert.id)}
                  className="mt-1 size-6"
                />
                <label htmlFor={`pick-${concert.id}`} className="text-base">
                  <span className="font-semibold">{concert.artist}</span>
                  {concert.isFeatured && <span className="ml-2 font-semibold text-accent">(recomendado)</span>}
                  {groupOf(concert, now) !== "week" && (
                    <span className="ml-2 font-semibold text-accent">({GROUP_LABELS[groupOf(concert, now)]})</span>
                  )}
                  <span className="block text-muted">
                    {concert.isWorthTrip
                      ? formatDateRange(concert.startsAt, concert.endsOn)
                      : formatConcertWhen(concert.startsAt)}
                    {localityLabel(concert) && ` · ${localityLabel(concert)}`}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )}
        <p role="status" aria-live="polite" className="mt-3 text-base font-medium text-[#8a4b00]" data-testid="size-warning">
          {warning ?? ""}
        </p>
      </fieldset>

      <section aria-labelledby="preview-title">
        <h2 id="preview-title" className="text-xl font-semibold">
          Vista previa
        </h2>
        {chosen.length === 0 ? (
          <p className="mt-2 text-base text-muted">Elige conciertos para ver el borrador.</p>
        ) : (
          <div
            className="mt-3 rounded-xl border border-line bg-white p-5"
            data-testid="draft-preview"
            // El HTML sale de render-html.ts, que escapa todo el contenido de los conciertos.
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )}
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={copy}
            disabled={chosen.length === 0}
            className="min-h-12 rounded-lg bg-accent px-6 text-base font-semibold text-white hover:bg-accent-dark disabled:opacity-50"
          >
            Copiar borrador
          </button>
          <p role="status" aria-live="polite" className="text-base font-medium" data-testid="copy-message">
            {copyMessage}
          </p>
        </div>
      </section>

      <section aria-labelledby="plain-title">
        <h2 id="plain-title" className="text-xl font-semibold">
          Texto plano (respaldo)
        </h2>
        <label htmlFor="plain-text" className="sr-only">
          Texto plano del borrador
        </label>
        <textarea
          id="plain-text"
          readOnly
          value={chosen.length === 0 ? "" : text}
          rows={14}
          className="mt-3 w-full rounded-lg border border-[#8a7d70] bg-white p-4 font-mono text-base"
        />
      </section>
    </div>
  );
}
