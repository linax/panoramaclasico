import { describe, expect, it } from "vitest";
import { buildSlug, resolveUniqueSlug } from "@/lib/concerts/slug";

describe("buildSlug", () => {
  it("arma artista-fecha con la fecha de Santiago", () => {
    // 2026-07-17 22:30 Santiago (UTC-4) = 2026-07-18 02:30 UTC; el dia local es el 17
    expect(buildSlug("Cuarteto Ñandú", new Date("2026-07-18T02:30:00Z"))).toBe("cuarteto-nandu-2026-07-17");
  });

  it("quita acentos, simbolos y espacios sobrantes", () => {
    expect(buildSlug("  Orquesta   de Cámara & Coro! ", new Date("2026-07-17T20:00:00Z"))).toBe(
      "orquesta-de-camara-coro-2026-07-17",
    );
  });

  it("usa un nombre generico si el artista no tiene letras ni numeros", () => {
    expect(buildSlug("***", new Date("2026-07-17T20:00:00Z"))).toBe("concierto-2026-07-17");
  });
});

describe("resolveUniqueSlug", () => {
  it("devuelve la base si esta libre", () => {
    expect(resolveUniqueSlug("trio-2026-07-17", [])).toBe("trio-2026-07-17");
  });

  it("dos conciertos del mismo artista el mismo dia reciben direcciones distintas", () => {
    expect(resolveUniqueSlug("trio-2026-07-17", ["trio-2026-07-17"])).toBe("trio-2026-07-17-2");
    expect(resolveUniqueSlug("trio-2026-07-17", ["trio-2026-07-17", "trio-2026-07-17-2"])).toBe(
      "trio-2026-07-17-3",
    );
  });
});
