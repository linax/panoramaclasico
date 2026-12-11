export type Concert = {
  id: string;
  cityId: string;
  slug: string;
  artist: string;
  summary: string;
  startsAt: Date;
  venue: string;
  linkUrl: string | null;
  isFeatured: boolean;
};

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
};

export const CONCERT_COLUMNS = "id, city_id, slug, artist, summary, starts_at, venue, link_url, is_featured";

export function toConcert(row: ConcertRow): Concert {
  return {
    id: row.id,
    cityId: row.city_id,
    slug: row.slug,
    artist: row.artist,
    summary: row.summary,
    startsAt: new Date(row.starts_at),
    venue: row.venue,
    linkUrl: row.link_url,
    isFeatured: row.is_featured,
  };
}
