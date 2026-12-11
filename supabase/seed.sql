-- Datos de ejemplo SOLO para desarrollo. No ejecutar en produccion.
-- Valdivia ya la crea la migracion 0001. Estos conciertos son ficticios y caen dentro de la semana actual.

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
