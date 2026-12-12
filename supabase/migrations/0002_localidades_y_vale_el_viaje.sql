-- Panorama Clasico: localidades de Los Rios y eventos "Vale el viaje" (ampliacion KTD1 a KTD4, KTD9).
-- Se ejecuta completo en el SQL Editor de Supabase, despues de 0001 y antes de desplegar el codigo.
-- Es aditiva y segura de volver a correr. Va en una transaccion: si algo falla, no queda nada a medias.
--
-- Antes de aplicarla, comprueba que hay a lo mas un concierto recomendado en toda la tabla, porque el indice nuevo
-- lo exige:  select count(*) from public.concerts where is_featured;  (si da mas de 1, desmarca los sobrantes).

begin;

-- ---------------------------------------------------------------------------
-- Columnas nuevas de conciertos
-- ---------------------------------------------------------------------------

alter table public.concerts
  add column if not exists is_worth_trip boolean not null default false,
  add column if not exists ends_on date,
  add column if not exists travel_time text;

alter table public.concerts drop constraint if exists concerts_travel_time_length;
alter table public.concerts
  add constraint concerts_travel_time_length check (travel_time is null or char_length(travel_time) <= 60);

-- Un evento "Vale el viaje" debe decir cuanto cuesta llegar (R6).
alter table public.concerts drop constraint if exists concerts_trip_has_travel_time;
alter table public.concerts
  add constraint concerts_trip_has_travel_time
  check (not is_worth_trip or (travel_time is not null and char_length(btrim(travel_time)) > 0));

-- Un evento "Vale el viaje" no puede ser el recomendado de la semana (KTD4).
alter table public.concerts drop constraint if exists concerts_trip_not_featured;
alter table public.concerts
  add constraint concerts_trip_not_featured check (not (is_worth_trip and is_featured));

-- ---------------------------------------------------------------------------
-- Un solo recomendado en todo el sitio (KTD4)
-- ---------------------------------------------------------------------------

drop index if exists public.concerts_one_featured_per_city;
create unique index if not exists concerts_one_featured
  on public.concerts (is_featured) where is_featured;

-- El trigger `concerts_single_featured` de 0001 se conserva; solo cambia lo que hace.
create or replace function public.unfeature_other_concerts() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.is_featured then
    update public.concerts
       set is_featured = false
     where is_featured
       and id <> new.id;
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Localidades: la administradora puede crear una nueva desde el panel (KTD5)
-- ---------------------------------------------------------------------------

drop policy if exists "cities_insert_admin" on public.cities;
create policy "cities_insert_admin" on public.cities
  for insert to authenticated with check (private.is_admin());

grant insert on public.cities to authenticated;

-- Las 12 comunas de la region de Los Rios y las ciudades de "Vale el viaje" de partida.
insert into public.cities (slug, name) values
  ('valdivia', 'Valdivia'),
  ('corral', 'Corral'),
  ('futrono', 'Futrono'),
  ('la-union', 'La Unión'),
  ('lago-ranco', 'Lago Ranco'),
  ('lanco', 'Lanco'),
  ('los-lagos', 'Los Lagos'),
  ('mafil', 'Máfil'),
  ('paillaco', 'Paillaco'),
  ('panguipulli', 'Panguipulli'),
  ('rio-bueno', 'Río Bueno'),
  ('san-jose-de-la-mariquina', 'San José de la Mariquina'),
  ('frutillar', 'Frutillar'),
  ('puerto-varas', 'Puerto Varas'),
  ('puerto-montt', 'Puerto Montt'),
  ('temuco', 'Temuco'),
  ('osorno', 'Osorno')
on conflict (slug) do nothing;

commit;
