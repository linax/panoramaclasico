import { HOME_CITY_NAME, HOME_CITY_SLUG, type Concert } from "./types";

/** Solo en desarrollo y sin Supabase configurado: conciertos de ejemplo para poder revisar el diseño. */
export function demoConcertsEnabled(): boolean {
  return process.env.NODE_ENV === "development" && !process.env.NEXT_PUBLIC_SUPABASE_URL;
}

function at(daysAhead: number, hour: number, minute = 0): Date {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  d.setHours(hour, minute, 0, 0);
  return d;
}

function isoDay(daysAhead: number): string {
  const d = at(daysAhead, 12);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function demoConcerts(): Concert[] {
  const base = {
    cityId: "demo",
    citySlug: HOME_CITY_SLUG,
    cityName: HOME_CITY_NAME,
    isWorthTrip: false,
    endsOn: null,
    travelTime: null,
  };
  return [
    {
      ...base,
      id: "demo-1",
      slug: "cuarteto-austral-demo",
      artist: "Cuarteto Austral",
      summary: "Cuatro cuerdas que conversan como amigos de toda la vida. Haydn y Piazzolla en una misma noche.",
      startsAt: at(2, 19, 30),
      venue: "Aula Magna UACh",
      linkUrl: "https://example.com",
      isFeatured: true,
    },
    {
      ...base,
      id: "demo-2",
      slug: "duo-calle-calle-demo",
      artist: "Dúo Calle-Calle",
      summary: "Piano y violonchelo, una hora de música tranquila para cerrar la semana.",
      startsAt: at(1, 20),
      venue: "Centro Cultural El Austral",
      linkUrl: null,
      isFeatured: false,
    },
    {
      ...base,
      id: "demo-3",
      slug: "ensamble-barroco-demo",
      artist: "Ensamble Barroco de Valdivia",
      summary: "Música de hace 300 años tocada con instrumentos de la época. Suena sorprendentemente fresca.",
      startsAt: at(8, 18),
      venue: "Catedral de Valdivia",
      linkUrl: "https://example.com",
      isFeatured: false,
    },
    {
      ...base,
      id: "demo-4",
      slug: "recital-de-guitarra-demo",
      artist: "Recital de guitarra: Camila Rojas",
      summary: "Guitarra sola, de Bach a Violeta Parra. Entrada liberada.",
      startsAt: at(9, 12, 30),
      venue: "Museo de Arte Contemporáneo",
      linkUrl: "https://example.com",
      isFeatured: false,
    },
    {
      ...base,
      id: "demo-5",
      citySlug: "panguipulli",
      cityName: "Panguipulli",
      slug: "trio-del-lago-demo",
      artist: "Trío del Lago",
      summary: "Música de cámara a orillas del lago, con vista a los volcanes.",
      startsAt: at(3, 19),
      venue: "Iglesia de Panguipulli",
      linkUrl: "https://example.com",
      isFeatured: false,
    },
    {
      ...base,
      id: "demo-6",
      citySlug: "frutillar",
      cityName: "Frutillar",
      slug: "semanas-musicales-demo",
      artist: "Semanas Musicales de Frutillar",
      summary: "Dos semanas de orquestas y solistas frente al lago Llanquihue. Vale la pena planearlo con tiempo.",
      startsAt: at(20, 19),
      endsOn: isoDay(25),
      travelTime: "2 h 30 min en auto",
      isWorthTrip: true,
      venue: "Teatro del Lago",
      linkUrl: "https://example.com/semanas-musicales",
      isFeatured: false,
    },
  ];
}
