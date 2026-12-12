import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Estas pruebas corren contra el proyecto de Supabase configurado en .env.local.
// Crean y borran sus propios datos (prefijo "rls-test-"). Usa un proyecto de desarrollo, no el de produccion.

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !anonKey || !serviceKey) {
  throw new Error(
    "Faltan NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY o SUPABASE_SERVICE_ROLE_KEY en .env.local. test:db necesita un proyecto de Supabase.",
  );
}

const runId = randomUUID().slice(0, 8);
const password = `Pw-${randomUUID()}`;
const adminEmail = `rls-admin-${runId}@example.com`;
const otherEmail = `rls-other-${runId}@example.com`;

const options = { auth: { persistSession: false, autoRefreshToken: false } };
const service = createClient(url, serviceKey, options);
const anon = createClient(url, anonKey, options);

let adminClient: SupabaseClient;
let otherClient: SupabaseClient;
let cityId: string;
const createdUserIds: string[] = [];

async function signedInClient(email: string): Promise<SupabaseClient> {
  const client = createClient(url!, anonKey!, options);
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw new Error(`No se pudo iniciar sesion de prueba: ${error.message}`);
  return client;
}

function concertInput(slug: string, extra: Record<string, unknown> = {}) {
  return {
    city_id: cityId,
    slug: `rls-test-${runId}-${slug}`,
    artist: `Artista ${slug}`,
    summary: "Resumen de prueba",
    starts_at: new Date(Date.now() + 86_400_000).toISOString(),
    venue: "Sala de prueba",
    ...extra,
  };
}

beforeAll(async () => {
  const { data: city, error } = await service.from("cities").select("id").eq("slug", "valdivia").single();
  if (error || !city) throw new Error(`Falta la ciudad Valdivia. Aplicaste las migraciones 0001 y 0002? (${error?.message})`);
  cityId = city.id;

  for (const email of [adminEmail, otherEmail]) {
    const { data, error: userError } = await service.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (userError || !data.user) throw new Error(`No se pudo crear el usuario de prueba: ${userError?.message}`);
    createdUserIds.push(data.user.id);
  }
  const { error: adminError } = await service.from("admins").insert({ email: adminEmail });
  if (adminError) throw new Error(`No se pudo registrar la administradora de prueba: ${adminError.message}`);

  adminClient = await signedInClient(adminEmail);
  otherClient = await signedInClient(otherEmail);
});

afterAll(async () => {
  await service.from("concerts").delete().like("slug", `rls-test-${runId}-%`);
  await service.from("cities").delete().like("slug", `rls-test-${runId}-%`);
  await service.from("subscribers").delete().like("email", `rls-test-${runId}-%`);
  await service.from("admins").delete().eq("email", adminEmail);
  for (const id of createdUserIds) await service.auth.admin.deleteUser(id);
});

describe("lectura publica", () => {
  it("un visitante lee ciudades y conciertos", async () => {
    await service.from("concerts").insert(concertInput("lectura"));
    const cities = await anon.from("cities").select("slug");
    expect(cities.error).toBeNull();
    expect(cities.data?.map((c) => c.slug)).toContain("valdivia");
    const concerts = await anon.from("concerts").select("slug").eq("slug", `rls-test-${runId}-lectura`);
    expect(concerts.error).toBeNull();
    expect(concerts.data).toHaveLength(1);
  });
});

describe("escritura de conciertos", () => {
  it("un visitante sin sesion no puede insertar, editar ni borrar", async () => {
    const insert = await anon.from("concerts").insert(concertInput("anon-insert"));
    expect(insert.error).not.toBeNull();

    const { data: target } = await service.from("concerts").insert(concertInput("anon-target")).select("id").single();
    const update = await anon.from("concerts").update({ artist: "Hackeado" }).eq("id", target!.id).select();
    expect(update.data ?? []).toHaveLength(0);
    const del = await anon.from("concerts").delete().eq("id", target!.id).select();
    expect(del.data ?? []).toHaveLength(0);

    const { data: after } = await service.from("concerts").select("artist").eq("id", target!.id).single();
    expect(after?.artist).toBe("Artista anon-target");
  });

  it("un usuario con sesion que no esta en administradores no puede escribir conciertos", async () => {
    const insert = await otherClient.from("concerts").insert(concertInput("other-insert"));
    expect(insert.error).not.toBeNull();

    const { data: target } = await service.from("concerts").insert(concertInput("other-target")).select("id").single();
    const update = await otherClient.from("concerts").update({ artist: "Hackeado" }).eq("id", target!.id).select();
    expect(update.data ?? []).toHaveLength(0);
    const del = await otherClient.from("concerts").delete().eq("id", target!.id).select();
    expect(del.data ?? []).toHaveLength(0);
  });

  it("una administradora puede crear, editar y borrar conciertos", async () => {
    const created = await adminClient.from("concerts").insert(concertInput("admin-crud")).select("id").single();
    expect(created.error).toBeNull();
    const id = created.data!.id;

    const updated = await adminClient.from("concerts").update({ artist: "Editado" }).eq("id", id).select("artist");
    expect(updated.error).toBeNull();
    expect(updated.data?.[0]?.artist).toBe("Editado");

    const deleted = await adminClient.from("concerts").delete().eq("id", id).select("id");
    expect(deleted.error).toBeNull();
    expect(deleted.data).toHaveLength(1);
  });

  it("rechaza un resumen de mas de 280 caracteres", async () => {
    const result = await adminClient
      .from("concerts")
      .insert(concertInput("largo", { summary: "x".repeat(281) }));
    expect(result.error).not.toBeNull();
  });
});

describe("recomendado unico en todo el sitio (ampliacion KTD4)", () => {
  it("marcar un segundo concierto como recomendado desmarca el primero, aunque sea de otra localidad", async () => {
    const other = await service.from("cities").select("id").eq("slug", "panguipulli").single();
    expect(other.error).toBeNull();
    const a = await adminClient
      .from("concerts")
      .insert(concertInput("feat-a", { is_featured: true }))
      .select("id")
      .single();
    expect(a.error).toBeNull();
    const b = await adminClient
      .from("concerts")
      .insert(concertInput("feat-b", { is_featured: true, city_id: other.data!.id }))
      .select("id")
      .single();
    expect(b.error).toBeNull();

    const { data } = await service.from("concerts").select("id, is_featured").in("id", [a.data!.id, b.data!.id]);
    const byId = Object.fromEntries((data ?? []).map((r) => [r.id, r.is_featured]));
    expect(byId[a.data!.id]).toBe(false);
    expect(byId[b.data!.id]).toBe(true);
  });

  it("un evento Vale el viaje no puede ser el recomendado", async () => {
    const result = await adminClient
      .from("concerts")
      .insert(concertInput("trip-feat", { is_worth_trip: true, travel_time: "2 h", is_featured: true }));
    expect(result.error).not.toBeNull();
  });
});

describe("localidades y Vale el viaje (ampliacion)", () => {
  it("la migracion 0002 deja las localidades de Los Rios y las de Vale el viaje legibles sin sesion", async () => {
    const { data, error } = await anon.from("cities").select("slug");
    expect(error).toBeNull();
    const slugs = (data ?? []).map((c) => c.slug);
    for (const slug of ["valdivia", "panguipulli", "la-union", "frutillar", "puerto-varas", "temuco"]) {
      expect(slugs).toContain(slug);
    }
  });

  it("un concierto en una localidad de Los Rios se inserta y se lee con su localidad", async () => {
    const city = await service.from("cities").select("id").eq("slug", "panguipulli").single();
    const created = await adminClient.from("concerts").insert(concertInput("rios", { city_id: city.data!.id })).select("id");
    expect(created.error).toBeNull();
    const read = await anon
      .from("concerts")
      .select("slug, cities(slug, name)")
      .eq("slug", `rls-test-${runId}-rios`)
      .single();
    expect(read.error).toBeNull();
    expect(read.data?.cities).toMatchObject({ slug: "panguipulli", name: "Panguipulli" });
  });

  it("un evento Vale el viaje sin tiempo de viaje es rechazado, y con tiempo y ultimo dia se guarda", async () => {
    const without = await adminClient.from("concerts").insert(concertInput("trip-sin", { is_worth_trip: true }));
    expect(without.error).not.toBeNull();
    const blank = await adminClient
      .from("concerts")
      .insert(concertInput("trip-vacio", { is_worth_trip: true, travel_time: "   " }));
    expect(blank.error).not.toBeNull();
    const ok = await adminClient
      .from("concerts")
      .insert(concertInput("trip-ok", { is_worth_trip: true, travel_time: "2 h 30 min", ends_on: "2030-01-25" }))
      .select("is_worth_trip, ends_on, travel_time")
      .single();
    expect(ok.error).toBeNull();
    expect(ok.data).toMatchObject({ is_worth_trip: true, ends_on: "2030-01-25", travel_time: "2 h 30 min" });
  });

  it("rechaza un tiempo de viaje de mas de 60 caracteres", async () => {
    const result = await adminClient
      .from("concerts")
      .insert(concertInput("trip-largo", { is_worth_trip: true, travel_time: "x".repeat(61) }));
    expect(result.error).not.toBeNull();
  });

  it("solo una administradora puede crear una localidad", async () => {
    const slug = `rls-test-${runId}-ciudad`;
    const anonInsert = await anon.from("cities").insert({ slug, name: "Ciudad de prueba" });
    expect(anonInsert.error).not.toBeNull();
    const otherInsert = await otherClient.from("cities").insert({ slug, name: "Ciudad de prueba" });
    expect(otherInsert.error).not.toBeNull();
    const adminInsert = await adminClient.from("cities").insert({ slug, name: "Ciudad de prueba" });
    expect(adminInsert.error).toBeNull();
  });

  it("una usuaria con sesion que no es administradora no puede editar ni borrar localidades", async () => {
    const update = await otherClient.from("cities").update({ name: "Hackeada" }).eq("slug", "valdivia").select();
    expect(update.data ?? []).toHaveLength(0);
    const del = await otherClient.from("cities").delete().eq("slug", "valdivia").select();
    expect(del.data ?? []).toHaveLength(0);
    const { data } = await service.from("cities").select("name").eq("slug", "valdivia").single();
    expect(data?.name).toBe("Valdivia");
  });
});

describe("suscriptores y administradores", () => {
  it("un visitante sin sesion no puede leer ni escribir suscriptores", async () => {
    const email = `rls-test-${runId}-anon@example.com`;
    const insert = await anon.from("subscribers").insert({ email });
    expect(insert.error).not.toBeNull();
    const read = await anon.from("subscribers").select("email");
    expect(read.error !== null || (read.data ?? []).length === 0).toBe(true);
  });

  it("un usuario con sesion tampoco puede leer ni escribir suscriptores", async () => {
    await service.from("subscribers").insert({ email: `rls-test-${runId}-secret@example.com` });
    const read = await otherClient.from("subscribers").select("email");
    expect(read.error !== null || (read.data ?? []).length === 0).toBe(true);
    const insert = await otherClient.from("subscribers").insert({ email: `rls-test-${runId}-x@example.com` });
    expect(insert.error).not.toBeNull();
  });

  it("ni un visitante ni una usuaria con sesion (administradora incluida) leen o escriben la tabla de administradores", async () => {
    for (const client of [anon, otherClient, adminClient]) {
      const read = await client.from("admins").select("email");
      expect(read.error !== null || (read.data ?? []).length === 0).toBe(true);
      const insert = await client.from("admins").insert({ email: `rls-test-${runId}-intruso@example.com` });
      expect(insert.error).not.toBeNull();
    }
  });

  it("la base impone correo normalizado y sin repetirse", async () => {
    const email = `rls-test-${runId}-dup@example.com`;
    expect((await service.from("subscribers").insert({ email })).error).toBeNull();
    expect((await service.from("subscribers").insert({ email })).error).not.toBeNull();
    expect((await service.from("subscribers").insert({ email: `RLS-TEST-${runId}-UP@example.com` })).error).not.toBeNull();
  });
});
