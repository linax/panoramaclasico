import { describe, expect, it } from "vitest";
import { buildDraft, editionSizeWarning, editionSizeWarningFor } from "@/lib/newsletter/build-draft";
import { renderDraftHtml } from "@/lib/newsletter/render-html";
import { renderDraftText } from "@/lib/newsletter/render-text";
import type { Concert } from "@/lib/concerts/types";

const SITE = "https://panoramaclasico.cl";
// Lunes 13 de julio de 2026, 08:00 en Santiago. Semana: 13 al 19 de julio. "Pronto": 20 al 26 de julio.
const NOW = new Date("2026-07-13T12:00:00Z");

function concert(slug: string, startsAt: string, extra: Partial<Concert> = {}): Concert {
  return {
    id: slug,
    cityId: "c",
    citySlug: "valdivia",
    cityName: "Valdivia",
    isWorthTrip: false,
    endsOn: null,
    travelTime: null,
    slug,
    artist: `Artista ${slug}`,
    summary: `Resumen de ${slug}.`,
    startsAt: new Date(startsAt),
    venue: `Sala ${slug}`,
    linkUrl: `https://tickets.example.com/${slug}`,
    isFeatured: false,
    ...extra,
  };
}

const five = [
  concert("lunes", "2026-07-13T23:00:00Z"),
  concert("martes", "2026-07-14T23:00:00Z"),
  concert("miercoles", "2026-07-15T23:00:00Z"),
  concert("jueves", "2026-07-16T23:00:00Z", { isFeatured: true }),
  concert("viernes", "2026-07-17T23:00:00Z"),
];

describe("buildDraft", () => {
  it("Covers AE4. con cinco conciertos y uno recomendado, trae los cinco con datos y enlaces y el recomendado primero y destacado", () => {
    const draft = buildDraft(five, SITE, NOW);
    expect(draft.items).toHaveLength(5);
    expect(draft.items[0]).toMatchObject({ artist: "Artista jueves", featured: true });
    expect(draft.items.slice(1).map((i) => i.artist)).toEqual([
      "Artista lunes",
      "Artista martes",
      "Artista miercoles",
      "Artista viernes",
    ]);
    const first = draft.items[0];
    expect(first.when).toBe("Jueves 16 de julio, 19:00 h");
    expect(first.venue).toBe("Sala jueves");
    expect(first.pageUrl).toBe(`${SITE}/conciertos/jueves`);
    expect(first.ticketsUrl).toBe("https://tickets.example.com/jueves");

    const text = renderDraftText(draft);
    const html = renderDraftHtml(draft);
    for (const c of five) {
      expect(text).toContain(`Artista ${c.slug}`);
      expect(text).toContain(`${SITE}/conciertos/${c.slug}`);
      expect(html).toContain(`${SITE}/conciertos/${c.slug}`);
    }
    expect(text.indexOf("Artista jueves")).toBeLessThan(text.indexOf("Artista lunes"));
    // En texto plano el rotulo va en mayusculas para destacarse sin formato.
    expect(text.toLowerCase()).toContain("recomendado de la semana");
    expect(html).toContain("Recomendado de la semana");
  });

  it("sin recomendado respeta el orden por fecha", () => {
    const draft = buildDraft([five[2], five[0], five[1]], SITE, NOW);
    expect(draft.items.map((i) => i.artist)).toEqual(["Artista lunes", "Artista martes", "Artista miercoles"]);
    expect(draft.items.every((i) => !i.featured)).toBe(true);
  });

  it("un concierto sin enlace de tickets sale sin ese boton y con el enlace a su ficha", () => {
    const draft = buildDraft([concert("solo", "2026-07-13T23:00:00Z", { linkUrl: null })], SITE, NOW);
    const html = renderDraftHtml(draft);
    const text = renderDraftText(draft);
    expect(draft.items[0].ticketsUrl).toBeNull();
    expect(html).not.toContain("Entradas e información");
    expect(text).not.toContain("Entradas e información");
    expect(html).toContain(`${SITE}/conciertos/solo`);
    expect(text).toContain(`${SITE}/conciertos/solo`);
  });

  it("los acentos, las enes y el ampersand salen bien en el texto con formato y en el plano", () => {
    const draft = buildDraft(
      [concert("x", "2026-07-13T23:00:00Z", { artist: "Dúo Ñandú & Cía <Cámara>", summary: "Música \"íntima\" & cercana." })],
      SITE,
      NOW,
    );
    const text = renderDraftText(draft);
    const html = renderDraftHtml(draft);
    expect(text).toContain("Dúo Ñandú & Cía <Cámara>");
    expect(text).toContain('Música "íntima" & cercana.');
    expect(html).toContain("Dúo Ñandú &amp; Cía &lt;Cámara&gt;");
    expect(html).toContain("Música &quot;íntima&quot; &amp; cercana.");
    expect(html).not.toContain("<Cámara>");
  });

  it("no modifica la lista recibida", () => {
    const input = [five[3], five[0]];
    buildDraft(input, SITE, NOW);
    expect(input.map((c) => c.slug)).toEqual(["jueves", "lunes"]);
  });
});

describe("buildDraft con grupos", () => {
  const week = [concert("a", "2026-07-14T23:00:00Z"), concert("b", "2026-07-15T23:00:00Z")];
  const soon = [concert("c", "2026-07-21T23:00:00Z"), concert("d", "2026-07-22T23:00:00Z"), concert("e", "2026-07-23T23:00:00Z")];
  const festival = concert("festival", "2026-08-03T23:00:00Z", {
    artist: "Semanas Musicales",
    isWorthTrip: true,
    endsOn: "2026-08-08",
    travelTime: "2 h 30 min en auto",
    citySlug: "frutillar",
    cityName: "Frutillar",
    venue: "Teatro del Lago",
  });

  it("Covers AE1. trae la semana, Pronto y Vale el viaje en ese orden y con sus rotulos", () => {
    const draft = buildDraft([festival, ...soon, ...week], SITE, NOW);
    expect(draft.items.map((i) => [i.artist, i.group])).toEqual([
      ["Artista a", "week"],
      ["Artista b", "week"],
      ["Artista c", "soon"],
      ["Artista d", "soon"],
      ["Artista e", "soon"],
      ["Semanas Musicales", "trip"],
    ]);
    const text = renderDraftText(draft);
    const html = renderDraftHtml(draft);
    for (const label of ["ESTA SEMANA", "PRONTO", "VALE EL VIAJE"]) expect(text).toContain(label);
    expect(text.indexOf("PRONTO")).toBeLessThan(text.indexOf("VALE EL VIAJE"));
    for (const label of ["Esta semana", "Pronto", "Vale el viaje"]) expect(html).toContain(`>${label}</h2>`);
  });

  it("con solo conciertos de la semana no hay rotulos de grupo", () => {
    const draft = buildDraft(week, SITE, NOW);
    expect(draft.showGroups).toBe(false);
    expect(renderDraftText(draft)).not.toMatch(/ESTA SEMANA|PRONTO/);
    expect(renderDraftHtml(draft)).not.toContain("Esta semana");
  });

  it("un evento Vale el viaje escribe su rango de fechas y su tiempo de viaje", () => {
    const draft = buildDraft([festival], SITE, NOW);
    expect(draft.items[0]).toMatchObject({ when: "3 al 8 de agosto", travelTime: "2 h 30 min en auto" });
    expect(renderDraftText(draft)).toContain("Desde Valdivia: 2 h 30 min en auto");
    expect(renderDraftHtml(draft)).toContain("Desde Valdivia: 2 h 30 min en auto");
  });

  it("escribe la localidad junto al lugar cuando no es Valdivia y no la repite en Valdivia", () => {
    const panguipulli = concert("p", "2026-07-14T23:00:00Z", { citySlug: "panguipulli", cityName: "Panguipulli" });
    const draft = buildDraft([panguipulli, week[0]], SITE, NOW);
    expect(draft.items[0].venue).toBe("Sala p · Panguipulli");
    expect(draft.items[1].venue).toBe("Sala a");
  });

  it("escapa en el HTML la localidad y el tiempo de viaje", () => {
    const risky = concert("r", "2026-08-03T23:00:00Z", {
      isWorthTrip: true,
      travelTime: "2 h <b>y media</b>",
      cityName: "Puerto <i>Varas</i>",
      citySlug: "puerto-varas",
    });
    const html = renderDraftHtml(buildDraft([risky], SITE, NOW));
    expect(html).toContain("2 h &lt;b&gt;y media&lt;/b&gt;");
    expect(html).toContain("Puerto &lt;i&gt;Varas&lt;/i&gt;");
    expect(html).not.toContain("<b>y media</b>");
  });

  it("una seleccion manual de 4 de la semana y uno de los 7 dias siguientes conserva los cinco", () => {
    const four = ["a", "b", "c", "d"].map((slug, i) => concert(slug, `2026-07-1${4 + i}T23:00:00Z`));
    const draft = buildDraft([...four, soon[0]], SITE, NOW);
    expect(draft.items).toHaveLength(5);
    expect(draft.items[4].group).toBe("soon");
  });

  it("el aviso de tamano usa el rango de 4 a 6 y no cuenta los eventos Vale el viaje", () => {
    expect(editionSizeWarningFor([...week, festival])).toMatch(/Esta edición tiene 2 conciertos/);
    expect(editionSizeWarningFor([...week, ...soon, festival, festival])).toBeNull();
    expect(editionSizeWarningFor([festival])).toMatch(/Elige/);
  });
});

describe("editionSizeWarning", () => {
  it("avisa con menos de 4 o mas de 6 conciertos, y no con 4 a 6", () => {
    expect(editionSizeWarning(3)).toMatch(/4 y 6/);
    expect(editionSizeWarning(7)).toMatch(/4 y 6/);
    expect(editionSizeWarning(4)).toBeNull();
    expect(editionSizeWarning(6)).toBeNull();
  });

  it("sin conciertos avisa que falta elegir", () => {
    expect(editionSizeWarning(0)).toMatch(/Elige/);
  });
});
