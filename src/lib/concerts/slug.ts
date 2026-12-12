import { santiagoParts } from "./week-window";

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Direccion base de una ficha: `<artista>-<AAAA-MM-DD>` con la fecha de Santiago (KTD9). */
export function buildSlug(artist: string, startsAt: Date): string {
  const name = slugify(artist) || "concierto";
  return `${name}-${santiagoParts(startsAt).date}`;
}

/** Agrega un sufijo numerico si la base ya esta en uso. */
export function resolveUniqueSlug(base: string, existing: readonly string[]): string {
  const taken = new Set(existing);
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}
