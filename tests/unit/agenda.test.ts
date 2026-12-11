import { describe, expect, it } from "vitest";
import { sortAgenda } from "@/lib/concerts/agenda";
import type { Concert } from "@/lib/concerts/types";

function concert(slug: string, startsAt: string, isFeatured = false): Concert {
  return {
    id: slug,
    cityId: "c",
    slug,
    artist: slug,
    summary: "x",
    startsAt: new Date(startsAt),
    venue: "v",
    linkUrl: null,
    isFeatured,
  };
}

describe("sortAgenda", () => {
  it("pone primero al recomendado aunque otro tenga fecha anterior", () => {
    const sorted = sortAgenda([
      concert("lunes", "2026-07-13T23:00:00Z"),
      concert("jueves", "2026-07-16T23:00:00Z", true),
      concert("martes", "2026-07-14T23:00:00Z"),
    ]);
    expect(sorted.map((c) => c.slug)).toEqual(["jueves", "lunes", "martes"]);
  });

  it("sin recomendado ordena por fecha", () => {
    const sorted = sortAgenda([concert("b", "2026-07-14T23:00:00Z"), concert("a", "2026-07-13T23:00:00Z")]);
    expect(sorted.map((c) => c.slug)).toEqual(["a", "b"]);
  });

  it("no modifica la lista original", () => {
    const original = [concert("b", "2026-07-14T23:00:00Z"), concert("a", "2026-07-13T23:00:00Z")];
    sortAgenda(original);
    expect(original.map((c) => c.slug)).toEqual(["b", "a"]);
  });
});
