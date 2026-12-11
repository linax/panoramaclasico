import { fromSantiagoInputValue } from "./week-window";

export const SUMMARY_MAX = 280;
const ARTIST_MAX = 120;
const VENUE_MAX = 160;

export type ConcertInput = {
  artist: string;
  summary: string;
  startsAt: Date;
  venue: string;
  linkUrl: string | null;
  isFeatured: boolean;
};

export type ConcertField = "artist" | "summary" | "startsAt" | "venue" | "linkUrl";
export type ConcertErrors = Partial<Record<ConcertField, string>>;

export type RawConcertForm = {
  artist?: string;
  summary?: string;
  startsAt?: string;
  venue?: string;
  linkUrl?: string;
  isFeatured?: string;
};

export function parseConcertForm(
  raw: RawConcertForm,
): { ok: true; data: ConcertInput } | { ok: false; errors: ConcertErrors } {
  const errors: ConcertErrors = {};

  const artist = (raw.artist ?? "").trim();
  if (!artist) errors.artist = "Escribe el nombre del artista o ensamble.";
  else if (artist.length > ARTIST_MAX) errors.artist = `El nombre puede tener hasta ${ARTIST_MAX} caracteres.`;

  const summary = (raw.summary ?? "").trim();
  if (!summary) errors.summary = "Escribe una o dos líneas sobre el concierto.";
  else if (summary.length > SUMMARY_MAX) {
    errors.summary = `El resumen puede tener hasta ${SUMMARY_MAX} caracteres y tiene ${summary.length}.`;
  }

  const startsAt = fromSantiagoInputValue((raw.startsAt ?? "").trim());
  if (!startsAt) errors.startsAt = "Elige el día y la hora del concierto.";

  const venue = (raw.venue ?? "").trim();
  if (!venue) errors.venue = "Escribe el lugar del concierto.";
  else if (venue.length > VENUE_MAX) errors.venue = `El lugar puede tener hasta ${VENUE_MAX} caracteres.`;

  let linkUrl: string | null = null;
  const link = (raw.linkUrl ?? "").trim();
  if (link) {
    try {
      const url = new URL(link);
      if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("protocolo");
      linkUrl = url.toString();
    } catch {
      errors.linkUrl = "El enlace debe empezar con https:// (por ejemplo, https://entradas.cl/mi-concierto).";
    }
  }

  if (Object.keys(errors).length > 0 || !startsAt) return { ok: false, errors };

  return {
    ok: true,
    data: { artist, summary, startsAt, venue, linkUrl, isFeatured: raw.isFeatured === "on" },
  };
}
