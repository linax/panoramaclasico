import { createPublicClient } from "@/lib/supabase/server";
import { demoConcerts, demoConcertsEnabled } from "./demo";
import { CONCERT_COLUMNS, toConcert, type Concert, type ConcertRow } from "./types";
import { getWeekWindow } from "./week-window";

/** Conciertos de la ventana de 7 dias (KTD5), ordenados por fecha. Lanza si la base falla. */
export async function getWeekConcerts(now: Date = new Date()): Promise<Concert[]> {
  const { start, end } = getWeekWindow(now);
  const { data, error } = await createPublicClient()
    .from("concerts")
    .select(CONCERT_COLUMNS)
    .gte("starts_at", start.toISOString())
    .lt("starts_at", end.toISOString())
    .order("starts_at", { ascending: true });
  if (error) throw new Error(`No se pudieron leer los conciertos: ${error.message}`);
  return (data as ConcertRow[]).map(toConcert);
}

/** Todos los conciertos (futuros y pasados) para el panel. */
export async function getAllConcerts(): Promise<Concert[]> {
  const { data, error } = await createPublicClient()
    .from("concerts")
    .select(CONCERT_COLUMNS)
    .order("starts_at", { ascending: true });
  if (error) throw new Error(`No se pudieron leer los conciertos: ${error.message}`);
  return (data as ConcertRow[]).map(toConcert);
}

export async function getConcertById(id: string): Promise<Concert | null> {
  const { data, error } = await createPublicClient().from("concerts").select(CONCERT_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new Error(`No se pudo leer el concierto: ${error.message}`);
  return data ? toConcert(data as ConcertRow) : null;
}

/** Conciertos por id, en el orden de la agenda. Ignora los ids que ya no existen. */
export async function getConcertsByIds(ids: string[]): Promise<Concert[]> {
  if (ids.length === 0) return [];
  const { data, error } = await createPublicClient().from("concerts").select(CONCERT_COLUMNS).in("id", ids);
  if (error) throw new Error(`No se pudieron leer los conciertos: ${error.message}`);
  return (data as ConcertRow[]).map(toConcert);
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
  return data ? toConcert(data as ConcertRow) : null;
}
