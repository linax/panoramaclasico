import { slugify } from "./slug";
import { fromSantiagoInputValue, santiagoParts } from "./week-window";

export const SUMMARY_MAX = 280;
const ARTIST_MAX = 120;
const VENUE_MAX = 160;
const CITY_MAX = 80;
export const TRAVEL_TIME_MAX = 60;

/** Valor de la lista de localidades que abre el campo para escribir una nueva (ampliacion KTD5). */
export const OTHER_CITY = "__otra__";

export type CityChoice = { kind: "existing"; slug: string } | { kind: "new"; slug: string; name: string };

export type ConcertInput = {
  artist: string;
  summary: string;
  startsAt: Date;
  venue: string;
  linkUrl: string | null;
  isFeatured: boolean;
  city: CityChoice;
  isWorthTrip: boolean;
  /** Ultimo dia de un evento de varios dias, "AAAA-MM-DD". */
  endsOn: string | null;
  travelTime: string | null;
};

export type ConcertField =
  | "artist"
  | "summary"
  | "startsAt"
  | "venue"
  | "linkUrl"
  | "city"
  | "isFeatured"
  | "endsOn"
  | "travelTime";
export type ConcertErrors = Partial<Record<ConcertField, string>>;

export type RawConcertForm = {
  artist?: string;
  summary?: string;
  startsAt?: string;
  venue?: string;
  linkUrl?: string;
  isFeatured?: string;
  citySlug?: string;
  newCity?: string;
  isWorthTrip?: string;
  endsOn?: string;
  travelTime?: string;
};

function isValidIsoDay(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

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

  let city: CityChoice | null = null;
  const citySlug = (raw.citySlug ?? "").trim();
  if (citySlug === OTHER_CITY) {
    const name = (raw.newCity ?? "").trim().replace(/\s+/g, " ");
    const slug = slugify(name);
    if (!name) errors.city = "Escribe el nombre de la localidad.";
    else if (name.length > CITY_MAX) errors.city = `El nombre de la localidad puede tener hasta ${CITY_MAX} caracteres.`;
    else if (!slug) errors.city = "El nombre de la localidad debe tener letras o números.";
    else city = { kind: "new", slug, name };
  } else if (/^[a-z0-9]+(-[a-z0-9]+)*$/.test(citySlug)) {
    city = { kind: "existing", slug: citySlug };
  } else {
    errors.city = "Elige la localidad del concierto.";
  }

  const isWorthTrip = raw.isWorthTrip === "on";
  const isFeatured = raw.isFeatured === "on";
  let endsOn: string | null = null;
  let travelTime: string | null = null;
  if (isWorthTrip) {
    travelTime = (raw.travelTime ?? "").trim();
    if (!travelTime) errors.travelTime = "Escribe cuánto se demora llegar desde Valdivia, por ejemplo 2 h 30 min en auto.";
    else if (travelTime.length > TRAVEL_TIME_MAX) {
      errors.travelTime = `El tiempo de viaje puede tener hasta ${TRAVEL_TIME_MAX} caracteres.`;
    }
    const lastDay = (raw.endsOn ?? "").trim();
    if (lastDay) {
      if (!isValidIsoDay(lastDay)) errors.endsOn = "Elige un día válido.";
      else if (startsAt && lastDay < santiagoParts(startsAt).date) {
        errors.endsOn = "El último día no puede ser anterior al día de inicio.";
      } else endsOn = lastDay;
    }
    if (isFeatured) errors.isFeatured = "Un evento «Vale el viaje» no puede ser el recomendado de la semana.";
  }

  if (Object.keys(errors).length > 0 || !startsAt || !city) return { ok: false, errors };

  return {
    ok: true,
    data: { artist, summary, startsAt, venue, linkUrl, isFeatured, city, isWorthTrip, endsOn, travelTime },
  };
}
