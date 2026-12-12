import { createPublicClient } from "@/lib/supabase/server";
import { demoConcerts, demoConcertsEnabled } from "./demo";
import { CONCERT_COLUMNS, HOME_CITY_SLUG, toConcert, type City, type Concert, type ConcertRow } from "./types";
import { getSoonWindow, getWeekWindow } from "./week-window";

/** El tipado de supabase-js no conoce la relacion `cities(...)`; se declara aqui una sola vez. */
function toConcerts(rows: unknown[] | null): Concert[] {
  return (rows as ConcertRow[]).map(toConcert);
}

/**
 * Lo que alimenta la portada (ampliacion KTD6, KTD7): los conciertos de la semana y de los 7 dias siguientes,
 * mas todos los eventos "Vale el viaje" (son pocos; su vigencia se decide en `groupAgenda`).
 * Lanza si la base falla.
 */
export async function getAgendaConcerts(now: Date = new Date()): Promise<Concert[]> {
  const { start } = getWeekWindow(now);
  const { end } = getSoonWindow(now);
  const client = createPublicClient();
  const [regular, trips] = await Promise.all([
    client
      .from("concerts")
      .select(CONCERT_COLUMNS)
      .eq("is_worth_trip", false)
      .gte("starts_at", start.toISOString())
      .lt("starts_at", end.toISOString())
      .order("starts_at", { ascending: true }),
    client.from("concerts").select(CONCERT_COLUMNS).eq("is_worth_trip", true).order("starts_at", { ascending: true }),
  ]);
  const error = regular.error ?? trips.error;
  if (error) throw new Error(`No se pudieron leer los conciertos: ${error.message}`);
  return toConcerts([...(regular.data ?? []), ...(trips.data ?? [])]);
}

/** Localidades disponibles para el panel, Valdivia primero y despues por nombre. */
export async function getCities(): Promise<City[]> {
  const { data, error } = await createPublicClient().from("cities").select("id, slug, name").order("name", { ascending: true });
  if (error) throw new Error(`No se pudieron leer las localidades: ${error.message}`);
  const cities = data as City[];
  return [...cities.filter((c) => c.slug === HOME_CITY_SLUG), ...cities.filter((c) => c.slug !== HOME_CITY_SLUG)];
}

/** Todos los conciertos (futuros y pasados) para el panel. */
export async function getAllConcerts(): Promise<Concert[]> {
  const { data, error } = await createPublicClient()
    .from("concerts")
    .select(CONCERT_COLUMNS)
    .order("starts_at", { ascending: true });
  if (error) throw new Error(`No se pudieron leer los conciertos: ${error.message}`);
  return toConcerts(data);
}

export async function getConcertById(id: string): Promise<Concert | null> {
  const { data, error } = await createPublicClient().from("concerts").select(CONCERT_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new Error(`No se pudo leer el concierto: ${error.message}`);
  return data ? toConcert(data as unknown as ConcertRow) : null;
}

/** Conciertos por id, en el orden de la agenda. Ignora los ids que ya no existen. */
export async function getConcertsByIds(ids: string[]): Promise<Concert[]> {
  if (ids.length === 0) return [];
  const { data, error } = await createPublicClient().from("concerts").select(CONCERT_COLUMNS).in("id", ids);
  if (error) throw new Error(`No se pudieron leer los conciertos: ${error.message}`);
  return toConcerts(data);
}

/** Ficha de un concierto por su direccion. Devuelve null si no existe. Sigue disponible cuando ya paso (R6). */
export async function getConcertBySlug(slug: string): Promise<Concert | null> {
  if (demoConcertsEnabled()) return demoConcerts().find((c) => c.slug === slug) ?? null;
  const { data, error } = await createPublicClient()
    .from("concerts")
    .select(CONCERT_COLUMNS)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`No se pudo leer el concierto: ${error.message}`);
  return data ? toConcert(data as unknown as ConcertRow) : null;
}
