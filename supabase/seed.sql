-- Datos de ejemplo SOLO para desarrollo. No ejecutar en produccion.
-- Valdivia ya la crea la migracion 0001; las demas localidades, la 0002. Estos conciertos son ficticios y caen dentro de la semana actual.

insert into public.concerts (city_id, slug, artist, summary, starts_at, venue, link_url, is_featured)
select c.id, v.slug, v.artist, v.summary, v.starts_at, v.venue, v.link_url, v.is_featured
from public.cities c,
(values
  ('cuarteto-de-ejemplo-seed', 'Cuarteto de Ejemplo',
   'Cuatro cuerdas conversando entre si. Una hora de musica para escuchar sin saber nada de musica.',
   date_trunc('day', now() at time zone 'America/Santiago') at time zone 'America/Santiago' + interval '2 days 19 hours 30 minutes',
   'Sala de ejemplo, Valdivia', 'https://example.com/entradas', true),
  ('duo-de-ejemplo-seed', 'Duo de Ejemplo',
   'Piano y violonchelo en un concierto corto y cercano.',
   date_trunc('day', now() at time zone 'America/Santiago') at time zone 'America/Santiago' + interval '4 days 20 hours',
   'Iglesia de ejemplo, Valdivia', null, false)
) as v(slug, artist, summary, starts_at, venue, link_url, is_featured)
where c.slug = 'valdivia'
on conflict (slug) do nothing;

-- Ampliacion a Los Rios (requiere la migracion 0002): un concierto en Panguipulli y un evento "Vale el viaje".
insert into public.concerts (city_id, slug, artist, summary, starts_at, venue, link_url, is_featured, is_worth_trip, ends_on, travel_time)
select c.id, v.slug, v.artist, v.summary, v.starts_at, v.venue, v.link_url, false, v.is_worth_trip, v.ends_on, v.travel_time
from public.cities c
join (values
  ('panguipulli', 'trio-lago-seed', 'Trío del Lago',
   'Un concierto de cámara a orillas del lago.',
   date_trunc('day', now() at time zone 'America/Santiago') at time zone 'America/Santiago' + interval '3 days 19 hours',
   'Iglesia de ejemplo, Panguipulli', null, false, null::date, null::text),
  ('frutillar', 'semanas-musicales-de-ejemplo-seed', 'Semanas Musicales de Ejemplo',
   'Un festival de varios días frente al lago Llanquihue.',
   date_trunc('day', now() at time zone 'America/Santiago') at time zone 'America/Santiago' + interval '20 days 19 hours',
   'Teatro de ejemplo, Frutillar', 'https://example.com/festival', true, (now() at time zone 'America/Santiago')::date + 25, '2 h 30 min en auto')
) as v(city_slug, slug, artist, summary, starts_at, venue, link_url, is_worth_trip, ends_on, travel_time)
  on c.slug = v.city_slug
on conflict (slug) do nothing;
