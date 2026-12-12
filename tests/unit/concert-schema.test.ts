import { describe, expect, it } from "vitest";
import { OTHER_CITY, parseConcertForm, SUMMARY_MAX } from "@/lib/concerts/schema";

const valid = {
  artist: "Cuarteto Sur",
  summary: "Cuatro cuerdas conversando entre sí.",
  startsAt: "2026-07-17T19:30",
  venue: "Teatro Municipal",
  linkUrl: "https://example.com/entradas",
  isFeatured: "on",
  citySlug: "valdivia",
};

describe("parseConcertForm", () => {
  it("acepta un concierto completo y convierte la hora de Santiago a un instante", () => {
    const result = parseConcertForm(valid);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data).toMatchObject({
      artist: "Cuarteto Sur",
      venue: "Teatro Municipal",
      linkUrl: "https://example.com/entradas",
      isFeatured: true,
    });
    // 19:30 en Santiago en julio (UTC-4) = 23:30 UTC
    expect(result.data.startsAt.toISOString()).toBe("2026-07-17T23:30:00.000Z");
  });

  it("rechaza un resumen de mas de 280 caracteres con un mensaje claro", () => {
    const result = parseConcertForm({ ...valid, summary: "x".repeat(SUMMARY_MAX + 1) });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.summary).toMatch(/280/);
  });

  it("acepta un resumen de exactamente 280 caracteres", () => {
    expect(parseConcertForm({ ...valid, summary: "x".repeat(SUMMARY_MAX) }).ok).toBe(true);
  });

  it("acepta una fecha ya pasada para poder cargar conciertos atrasados", () => {
    expect(parseConcertForm({ ...valid, startsAt: "2020-01-05T10:00" }).ok).toBe(true);
  });

  it("pide los campos obligatorios", () => {
    const result = parseConcertForm({ artist: " ", summary: "", startsAt: "", venue: "" });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors).sort()).toEqual(["artist", "city", "startsAt", "summary", "venue"]);
  });

  it("el enlace es opcional y vacio se guarda como ninguno", () => {
    const result = parseConcertForm({ ...valid, linkUrl: "  " });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.linkUrl).toBeNull();
  });

  it("rechaza enlaces que no son http o https", () => {
    for (const linkUrl of ["javascript:alert(1)", "ftp://x.cl", "no es un enlace", "www.example.com"]) {
      const result = parseConcertForm({ ...valid, linkUrl });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.errors.linkUrl).toBeTruthy();
    }
  });

  it("sin la marca de recomendado queda en falso", () => {
    const result = parseConcertForm({ ...valid, isFeatured: undefined });
    expect(result.ok && result.data.isFeatured).toBe(false);
  });
});

describe("parseConcertForm: localidad", () => {
  it("acepta una localidad existente por su direccion", () => {
    const result = parseConcertForm({ ...valid, citySlug: "panguipulli" });
    expect(result.ok && result.data.city).toEqual({ kind: "existing", slug: "panguipulli" });
  });

  it("un concierto sin localidad elegida devuelve el error", () => {
    const result = parseConcertForm({ ...valid, citySlug: "" });
    expect(!result.ok && result.errors.city).toBeTruthy();
  });

  it("Otra localidad guarda el nombre sin espacios sobrantes y su direccion en minusculas y sin tildes", () => {
    const result = parseConcertForm({ ...valid, citySlug: OTHER_CITY, newCity: "  Puerto   Octay " });
    expect(result.ok && result.data.city).toEqual({ kind: "new", slug: "puerto-octay", name: "Puerto Octay" });
    const accents = parseConcertForm({ ...valid, citySlug: OTHER_CITY, newCity: "Valdivía" });
    expect(accents.ok && accents.data.city).toMatchObject({ kind: "new", slug: "valdivia" });
  });

  it("Otra localidad sin nombre o sin letras ni numeros devuelve el error en la localidad", () => {
    for (const newCity of ["", "   ", "!!!"]) {
      const result = parseConcertForm({ ...valid, citySlug: OTHER_CITY, newCity });
      expect(!result.ok && result.errors.city).toBeTruthy();
    }
  });
});

describe("parseConcertForm: Vale el viaje", () => {
  const trip = { ...valid, isFeatured: undefined, citySlug: "frutillar", isWorthTrip: "on", travelTime: "2 h 30 min" };

  it("acepta un evento de varios dias con su tiempo de viaje", () => {
    const result = parseConcertForm({ ...trip, endsOn: "2026-07-25" });
    expect(result.ok && result.data).toMatchObject({ isWorthTrip: true, endsOn: "2026-07-25", travelTime: "2 h 30 min" });
  });

  it("sin tiempo de viaje devuelve el error en ese campo", () => {
    const result = parseConcertForm({ ...trip, travelTime: "  " });
    expect(!result.ok && result.errors.travelTime).toBeTruthy();
  });

  it("rechaza un tiempo de viaje de mas de 60 caracteres", () => {
    const result = parseConcertForm({ ...trip, travelTime: "x".repeat(61) });
    expect(!result.ok && result.errors.travelTime).toBeTruthy();
  });

  it("un ultimo dia anterior al de inicio devuelve el error", () => {
    const result = parseConcertForm({ ...trip, endsOn: "2026-07-16" });
    expect(!result.ok && result.errors.endsOn).toMatch(/anterior/);
  });

  it("el ultimo dia es opcional y rechaza fechas que no existen", () => {
    expect(parseConcertForm({ ...trip, endsOn: "" }).ok).toBe(true);
    const result = parseConcertForm({ ...trip, endsOn: "2026-02-31" });
    expect(!result.ok && result.errors.endsOn).toBeTruthy();
  });

  it("Vale el viaje con recomendado marcado devuelve el error", () => {
    const result = parseConcertForm({ ...trip, isFeatured: "on" });
    expect(!result.ok && result.errors.isFeatured).toBeTruthy();
  });

  it("un concierto comun ignora un tiempo de viaje y un ultimo dia que hayan quedado escritos", () => {
    const result = parseConcertForm({ ...valid, travelTime: "2 h", endsOn: "2026-07-25" });
    expect(result.ok && result.data).toMatchObject({ isWorthTrip: false, travelTime: null, endsOn: null });
  });
});
