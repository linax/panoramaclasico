import { describe, expect, it } from "vitest";
import { buildDraft, editionSizeWarning } from "@/lib/newsletter/build-draft";
import { renderDraftHtml } from "@/lib/newsletter/render-html";
import { renderDraftText } from "@/lib/newsletter/render-text";
import type { Concert } from "@/lib/concerts/types";

const SITE = "https://panoramaclasico.cl";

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
    const draft = buildDraft(five, SITE);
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
    const draft = buildDraft([five[2], five[0], five[1]], SITE);
    expect(draft.items.map((i) => i.artist)).toEqual(["Artista lunes", "Artista martes", "Artista miercoles"]);
    expect(draft.items.every((i) => !i.featured)).toBe(true);
  });

  it("un concierto sin enlace de tickets sale sin ese boton y con el enlace a su ficha", () => {
    const draft = buildDraft([concert("solo", "2026-07-13T23:00:00Z", { linkUrl: null })], SITE);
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
    buildDraft(input, SITE);
    expect(input.map((c) => c.slug)).toEqual(["jueves", "lunes"]);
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
