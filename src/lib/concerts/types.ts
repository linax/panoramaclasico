export const HOME_CITY_SLUG = "valdivia";
export const HOME_CITY_NAME = "Valdivia";

export type Concert = {
  id: string;
  cityId: string;
  /** Localidad del concierto (ampliación KTD1). */
  citySlug: string;
  cityName: string;
  slug: string;
  artist: string;
  summary: string;
  startsAt: Date;
  venue: string;
  linkUrl: string | null;
  isFeatured: boolean;
  /** Evento fuera de Los Ríos que vale el viaje (ampliación KTD2). */
  isWorthTrip: boolean;
  /** Último día de un evento de varios días, "AAAA-MM-DD" (ampliación KTD3). */
  endsOn: string | null;
  travelTime: string | null;
};

export type City = { id: string; slug: string; name: string };

export type ConcertRow = {
  id: string;
  city_id: string;
  slug: string;
  artist: string;
  summary: string;
  starts_at: string;
  venue: string;
  link_url: string | null;
  is_featured: boolean;
  is_worth_trip: boolean;
  ends_on: string | null;
  travel_time: string | null;
  cities: { slug: string; name: string } | null;
};

export const CONCERT_COLUMNS =
  "id, city_id, slug, artist, summary, starts_at, venue, link_url, is_featured, is_worth_trip, ends_on, travel_time, cities(slug, name)";

export function toConcert(row: ConcertRow): Concert {
  return {
    id: row.id,
    cityId: row.city_id,
    citySlug: row.cities?.slug ?? HOME_CITY_SLUG,
    cityName: row.cities?.name ?? HOME_CITY_NAME,
    slug: row.slug,
    artist: row.artist,
    summary: row.summary,
    startsAt: new Date(row.starts_at),
    venue: row.venue,
    linkUrl: row.link_url,
    isFeatured: row.is_featured,
    isWorthTrip: row.is_worth_trip,
    endsOn: row.ends_on,
    travelTime: row.travel_time,
  };
}

/** La localidad se muestra solo cuando no es Valdivia (R1). */
export function localityLabel(concert: Pick<Concert, "citySlug" | "cityName">): string | null {
  return concert.citySlug === HOME_CITY_SLUG ? null : concert.cityName;
}

/** Lugar del concierto, con la localidad cuando no es Valdivia (R1). */
export function venueWithLocality(concert: Pick<Concert, "venue" | "citySlug" | "cityName">): string {
  const locality = localityLabel(concert);
  return locality ? `${concert.venue} · ${locality}` : concert.venue;
}
