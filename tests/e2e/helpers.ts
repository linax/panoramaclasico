import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { Page } from "@playwright/test";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  throw new Error("test:e2e necesita NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en .env.local (proyecto de desarrollo).");
}

export const service = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

/** Prefijo propio de cada ejecucion: todo lo que crean las pruebas lo lleva y se borra al terminar. */
export const RUN = randomUUID().slice(0, 8);
export const slugPrefix = `e2e-${RUN}-`;
export const emailPrefix = `e2e-${RUN}-`;

const DAY = 86_400_000;

export function inDays(days: number, hour = 12): Date {
  const d = new Date(Date.now() + days * DAY);
  d.setUTCHours(hour, 0, 0, 0);
  return d;
}

export async function seedConcert(
  key: string,
  options: { startsAt: Date; isFeatured?: boolean; linkUrl?: string | null; summary?: string; artist?: string },
) {
  const { data: city } = await service.from("cities").select("id").eq("slug", "valdivia").single();
  const { data, error } = await service
    .from("concerts")
    .insert({
      city_id: city!.id,
      slug: `${slugPrefix}${key}`,
      artist: options.artist ?? `Artista ${key} ${RUN}`,
      summary: options.summary ?? `Resumen de ${key}.`,
      starts_at: options.startsAt.toISOString(),
      venue: `Sala ${key}`,
      link_url: options.linkUrl === undefined ? `https://example.com/${key}` : options.linkUrl,
      is_featured: options.isFeatured ?? false,
    })
    .select("id, slug, artist")
    .single();
  if (error) throw new Error(`No se pudo sembrar el concierto ${key}: ${error.message}`);
  return data;
}

export async function cleanupData() {
  await service.from("concerts").delete().like("slug", `${slugPrefix}%`);
  await service.from("subscribers").delete().like("email", `${emailPrefix}%`);
}

/** Verdadero si hay conciertos ajenos a las pruebas dentro de la semana (impide probar la agenda vacia). */
export async function hasForeignConcertsInWindow(): Promise<boolean> {
  const now = new Date();
  const end = new Date(now.getTime() + 8 * DAY);
  const { data } = await service
    .from("concerts")
    .select("slug")
    .gte("starts_at", new Date(now.getTime() - DAY).toISOString())
    .lt("starts_at", end.toISOString())
    .not("slug", "like", `${slugPrefix}%`);
  return (data ?? []).length > 0;
}

export type TestAdmin = { email: string; userId: string };

export async function createTestAdmin(label = "admin"): Promise<TestAdmin> {
  const email = `${emailPrefix}${label}@example.com`;
  const { data, error } = await service.auth.admin.createUser({ email, email_confirm: true });
  if (error || !data.user) throw new Error(`No se pudo crear el usuario de prueba: ${error?.message}`);
  return { email, userId: data.user.id };
}

export async function registerAdmin(email: string) {
  const { error } = await service.from("admins").insert({ email });
  if (error) throw new Error(`No se pudo registrar la administradora de prueba: ${error.message}`);
}

export async function deleteTestUser(user: TestAdmin) {
  await service.from("admins").delete().eq("email", user.email);
  await service.auth.admin.deleteUser(user.userId);
}

/** Abre sesion con el mismo enlace que llega por correo, pasando por /auth/confirm. */
export async function loginWithMagicLink(page: Page, email: string) {
  const { data, error } = await service.auth.admin.generateLink({ type: "magiclink", email });
  if (error || !data.properties?.hashed_token) throw new Error(`No se pudo generar el enlace: ${error?.message}`);
  await page.goto(`/auth/confirm?token_hash=${data.properties.hashed_token}&type=magiclink`);
}
