import { describe, expect, it } from "vitest";
import { parseConcertForm, SUMMARY_MAX } from "@/lib/concerts/schema";

const valid = {
  artist: "Cuarteto Sur",
  summary: "Cuatro cuerdas conversando entre sí.",
  startsAt: "2026-07-17T19:30",
  venue: "Teatro Municipal",
  linkUrl: "https://example.com/entradas",
  isFeatured: "on",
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
    expect(Object.keys(result.errors).sort()).toEqual(["artist", "startsAt", "summary", "venue"]);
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
