import { describe, expect, it } from "vitest";
import { WEEK_MIN, groupAgenda, groupOf, sortAgenda } from "@/lib/concerts/agenda";
import type { Concert } from "@/lib/concerts/types";

function concert(slug: string, startsAt: string, isFeatured = false): Concert {
  return {
    id: slug,
    cityId: "c",
    citySlug: "valdivia",
    cityName: "Valdivia",
    isWorthTrip: false,
    endsOn: null,
    travelTime: null,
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

// Viernes 2026-07-10 15:00 en Santiago. Semana: 10 al 16 de julio. "Pronto": 17 al 23 de julio.
const NOW = new Date("2026-07-10T19:00:00Z");

function trip(slug: string, startsAt: string, endsOn: string | null = null): Concert {
  return { ...concert(slug, startsAt), isWorthTrip: true, endsOn, travelTime: "2 h", citySlug: "frutillar", cityName: "Frutillar" };
}

describe("WEEK_MIN", () => {
  it("es el minimo de 4 conciertos de R12 del plan base", () => {
    expect(WEEK_MIN).toBe(4);
  });
});

describe("groupAgenda", () => {
  const inWeek = (n: number) =>
    Array.from({ length: n }, (_, i) => concert(`s${i}`, `2026-07-1${i + 1}T23:00:00Z`));
  const nextWeek = (n: number) =>
    Array.from({ length: n }, (_, i) => concert(`p${i}`, `2026-07-2${i}T23:00:00Z`));

  it("Covers AE1. con 2 en la semana, 3 la siguiente y un evento, reparte 2, 3 y 1", () => {
    const groups = groupAgenda([...inWeek(2), ...nextWeek(3), trip("festival", "2026-08-01T23:00:00Z")], NOW);
    expect(groups.week).toHaveLength(2);
    expect(groups.soon.map((c) => c.slug)).toEqual(["p0", "p1", "p2"]);
    expect(groups.trips.map((c) => c.slug)).toEqual(["festival"]);
  });

  it("con 4 conciertos en la semana no hay grupo Pronto, y con 3 si", () => {
    expect(groupAgenda([...inWeek(4), ...nextWeek(2)], NOW).soon).toEqual([]);
    expect(groupAgenda([...inWeek(3), ...nextWeek(2)], NOW).soon).toHaveLength(2);
  });

  it("un evento Vale el viaje nunca cae en la semana ni en Pronto", () => {
    const groups = groupAgenda([trip("t", "2026-07-12T23:00:00Z"), trip("u", "2026-07-20T23:00:00Z")], NOW);
    expect(groups.week).toEqual([]);
    expect(groups.soon).toEqual([]);
    expect(groups.trips).toHaveLength(2);
  });

  it("Covers AE2. un evento de varios dias sigue vigente hasta el fin de su ultimo dia y despues desaparece", () => {
    const festival = trip("festival", "2026-07-20T23:00:00Z", "2026-07-25");
    expect(groupAgenda([festival], new Date("2026-07-22T15:00:00Z")).trips).toHaveLength(1);
    expect(groupAgenda([festival], new Date("2026-07-26T03:59:59Z")).trips).toHaveLength(1);
    expect(groupAgenda([festival], new Date("2026-07-26T04:00:00Z")).trips).toHaveLength(0);
  });

  it("un evento sin ultimo dia dura solo el dia de su inicio", () => {
    const single = trip("single", "2026-07-12T23:00:00Z");
    expect(groupAgenda([single], new Date("2026-07-13T03:00:00Z")).trips).toHaveLength(1);
    expect(groupAgenda([single], new Date("2026-07-13T04:00:00Z")).trips).toHaveLength(0);
  });

  it("devuelve todos los eventos vigentes ordenados por fecha de inicio, sin tope", () => {
    const events = ["2026-09-01", "2026-08-01", "2026-10-01", "2026-07-20", "2026-11-01"].map((d, i) =>
      trip(`e${i}`, `${d}T23:00:00Z`),
    );
    const slugs = groupAgenda(events, NOW).trips.map((c) => c.slug);
    expect(slugs).toEqual(["e3", "e1", "e0", "e2", "e4"]);
  });

  it("deja fuera lo que no esta en ninguna ventana", () => {
    const groups = groupAgenda([concert("lejos", "2026-09-01T23:00:00Z"), concert("ayer", "2026-07-08T23:00:00Z")], NOW);
    expect(groups).toEqual({ week: [], soon: [], trips: [] });
  });
});

describe("groupOf", () => {
  it("manda a Pronto un concierto de los 7 dias siguientes sin mirar cuantos hay en la semana", () => {
    expect(groupOf(concert("p", "2026-07-20T23:00:00Z"), NOW)).toBe("soon");
  });

  it("manda a la semana un concierto fuera de las dos ventanas, para no perderlo en una seleccion manual", () => {
    expect(groupOf(concert("lejos", "2026-09-01T23:00:00Z"), NOW)).toBe("week");
    expect(groupOf(concert("pasado", "2026-07-01T23:00:00Z"), NOW)).toBe("week");
  });

  it("un evento marcado es siempre Vale el viaje", () => {
    expect(groupOf(trip("t", "2026-07-12T23:00:00Z"), NOW)).toBe("trip");
  });
});

describe("limites de las ventanas", () => {
  // Fin de la semana: viernes 17 de julio 00:00 en Santiago (04:00 UTC). Fin de Pronto: viernes 24 de julio 00:00.
  it("un concierto justo en el fin de la semana va a Pronto y uno un segundo antes va a la semana", () => {
    const groups = groupAgenda(
      [concert("justo", "2026-07-17T04:00:00Z"), concert("antes", "2026-07-17T03:59:59Z")],
      NOW,
    );
    expect(groups.week.map((c) => c.slug)).toEqual(["antes"]);
    expect(groups.soon.map((c) => c.slug)).toEqual(["justo"]);
  });

  it("el fin de Pronto es exclusivo", () => {
    const groups = groupAgenda(
      [concert("dentro", "2026-07-24T03:59:59Z"), concert("fuera", "2026-07-24T04:00:00Z")],
      NOW,
    );
    expect(groups.soon.map((c) => c.slug)).toEqual(["dentro"]);
  });
});
