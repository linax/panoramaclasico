"use server";

import { redirect } from "next/navigation";
import { assertAdmin } from "@/lib/admin/guard";
import { createPublicClient } from "@/lib/supabase/server";
import { parseConcertForm, type CityChoice, type ConcertErrors, type RawConcertForm } from "./schema";
import { buildSlug, resolveUniqueSlug } from "./slug";

export type ConcertFormState = {
  status: "idle" | "error";
  message: string;
  errors: ConcertErrors;
  values: RawConcertForm;
};

const SAVE_FAILED = "No pudimos guardar el concierto. Revisa los datos e inténtalo de nuevo.";

function rawFromForm(formData: FormData): RawConcertForm {
  const get = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : undefined;
  };
  return {
    artist: get("artist"),
    summary: get("summary"),
    startsAt: get("startsAt"),
    venue: get("venue"),
    linkUrl: get("linkUrl"),
    isFeatured: get("isFeatured"),
    citySlug: get("citySlug"),
    newCity: get("newCity"),
    isWorthTrip: get("isWorthTrip"),
    endsOn: get("endsOn"),
    travelTime: get("travelTime"),
  };
}

/**
 * Id de la localidad elegida. Una localidad nueva se busca primero por su direccion normalizada y solo se crea si
 * no existe, con la sesion de la administradora (ampliacion KTD5). Devuelve null si no se pudo resolver.
 */
async function resolveCityId(supabase: Awaited<ReturnType<typeof assertAdmin>>["supabase"], city: CityChoice): Promise<string | null> {
  const { data: existing, error } = await createPublicClient().from("cities").select("id").eq("slug", city.slug).maybeSingle();
  if (error) {
    console.error("No se pudo leer la localidad:", error.message);
    return null;
  }
  if (existing) return existing.id;
  if (city.kind === "existing") return null;
  const { data: created, error: insertError } = await supabase
    .from("cities")
    .insert({ slug: city.slug, name: city.name })
    .select("id")
    .single();
  if (insertError || !created) {
    console.error("No se pudo crear la localidad:", insertError?.message);
    return null;
  }
  return created.id;
}

function failure(values: RawConcertForm, errors: ConcertErrors, message = ""): ConcertFormState {
  return { status: "error", message, errors, values };
}

export async function createConcertAction(_previous: ConcertFormState, formData: FormData): Promise<ConcertFormState> {
  const { supabase } = await assertAdmin();
  const values = rawFromForm(formData);
  const parsed = parseConcertForm(values);
  if (!parsed.ok) return failure(values, parsed.errors, "Revisa los campos marcados.");
  const { data: input } = parsed;

  const base = buildSlug(input.artist, input.startsAt);
  const [cityId, { data: taken }] = await Promise.all([
    resolveCityId(supabase, input.city),
    createPublicClient().from("concerts").select("slug").like("slug", `${base}%`),
  ]);
  if (!cityId) return failure(values, { city: "No pudimos encontrar o crear esa localidad." }, SAVE_FAILED);
  const slug = resolveUniqueSlug(base, (taken ?? []).map((row) => row.slug));

  const { error } = await supabase.from("concerts").insert({
    city_id: cityId,
    slug,
    artist: input.artist,
    summary: input.summary,
    starts_at: input.startsAt.toISOString(),
    venue: input.venue,
    link_url: input.linkUrl,
    is_featured: input.isFeatured,
    is_worth_trip: input.isWorthTrip,
    ends_on: input.endsOn,
    travel_time: input.travelTime,
  });
  if (error) {
    console.error("No se pudo crear el concierto:", error.message);
    return failure(values, {}, SAVE_FAILED);
  }
  redirect("/admin/conciertos?guardado=1");
}

export async function updateConcertAction(
  id: string,
  _previous: ConcertFormState,
  formData: FormData,
): Promise<ConcertFormState> {
  const { supabase } = await assertAdmin();
  const values = rawFromForm(formData);
  const parsed = parseConcertForm(values);
  if (!parsed.ok) return failure(values, parsed.errors, "Revisa los campos marcados.");
  const { data: input } = parsed;

  const cityId = await resolveCityId(supabase, input.city);
  if (!cityId) return failure(values, { city: "No pudimos encontrar o crear esa localidad." }, SAVE_FAILED);

  // La direccion (slug) no se toca al editar: los enlaces ya compartidos deben seguir funcionando (KTD9).
  const { data, error } = await supabase
    .from("concerts")
    .update({
      city_id: cityId,
      artist: input.artist,
      summary: input.summary,
      starts_at: input.startsAt.toISOString(),
      venue: input.venue,
      link_url: input.linkUrl,
      is_featured: input.isFeatured,
      is_worth_trip: input.isWorthTrip,
      ends_on: input.endsOn,
      travel_time: input.travelTime,
    })
    .eq("id", id)
    .select("id");
  if (error || !data || data.length === 0) {
    if (error) console.error("No se pudo editar el concierto:", error.message);
    return failure(values, {}, SAVE_FAILED);
  }
  redirect("/admin/conciertos?guardado=1");
}

export async function deleteConcertAction(id: string): Promise<void> {
  const { supabase } = await assertAdmin();
  const { error } = await supabase.from("concerts").delete().eq("id", id);
  if (error) {
    console.error("No se pudo borrar el concierto:", error.message);
    throw new Error("No pudimos borrar el concierto.");
  }
  redirect("/admin/conciertos?borrado=1");
}
