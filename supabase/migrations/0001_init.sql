-- Panorama Clasico: modelo de datos y reglas de acceso (KTD2, KTD3, KTD7).
-- Se puede ejecutar completo en el SQL Editor de Supabase. Es seguro volver a correrlo.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tablas
-- ---------------------------------------------------------------------------

create table if not exists public.cities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null
);

create table if not exists public.concerts (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities (id),
  slug text not null unique,
  artist text not null check (char_length(btrim(artist)) > 0),
  summary text not null check (char_length(summary) <= 280),
  starts_at timestamptz not null,
  venue text not null check (char_length(btrim(venue)) > 0),
  link_url text,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists concerts_city_starts_at_idx on public.concerts (city_id, starts_at);

-- A lo mas un concierto recomendado por ciudad (KTD7).
create unique index if not exists concerts_one_featured_per_city
  on public.concerts (city_id) where is_featured;

create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(btrim(email))),
  created_at timestamptz not null default now()
);

create table if not exists public.admins (
  email text primary key check (email = lower(btrim(email)))
);

-- ---------------------------------------------------------------------------
-- Ciudad inicial: solo Valdivia en esta version (R11)
-- ---------------------------------------------------------------------------

insert into public.cities (slug, name) values ('valdivia', 'Valdivia')
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Funciones y triggers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists concerts_set_updated_at on public.concerts;
create trigger concerts_set_updated_at
  before update on public.concerts
  for each row execute function public.set_updated_at();

-- Marcar un concierto como recomendado desmarca el anterior de la misma ciudad (KTD7).
create or replace function public.unfeature_other_concerts() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.is_featured then
    update public.concerts
       set is_featured = false
     where city_id = new.city_id
       and is_featured
       and id <> new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists concerts_single_featured on public.concerts;
create trigger concerts_single_featured
  before insert or update of is_featured on public.concerts
  for each row execute function public.unfeature_other_concerts();

-- La tabla `admins` no es legible desde el navegador. Esta funcion, que corre con los
-- permisos de su duena, es la unica forma en que las politicas consultan quien administra.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create or replace function private.is_admin() returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
      from public.admins
     where email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Reglas de acceso por fila (RLS)
-- ---------------------------------------------------------------------------

alter table public.cities enable row level security;
alter table public.concerts enable row level security;
alter table public.subscribers enable row level security;
alter table public.admins enable row level security;

-- Ciudades y conciertos: lectura publica; escritura de conciertos solo para administradores.
drop policy if exists "cities_read_public" on public.cities;
create policy "cities_read_public" on public.cities
  for select to anon, authenticated using (true);

drop policy if exists "concerts_read_public" on public.concerts;
create policy "concerts_read_public" on public.concerts
  for select to anon, authenticated using (true);

drop policy if exists "concerts_insert_admin" on public.concerts;
create policy "concerts_insert_admin" on public.concerts
  for insert to authenticated with check (private.is_admin());

drop policy if exists "concerts_update_admin" on public.concerts;
create policy "concerts_update_admin" on public.concerts
  for update to authenticated using (private.is_admin()) with check (private.is_admin());

drop policy if exists "concerts_delete_admin" on public.concerts;
create policy "concerts_delete_admin" on public.concerts
  for delete to authenticated using (private.is_admin());

-- Suscriptores y administradores: sin politicas, asi que ni visitantes ni usuarios con sesion
-- los leen ni los escriben desde el navegador. Solo el servidor, con la clave de servicio.
revoke all on public.subscribers from anon, authenticated;
revoke all on public.admins from anon, authenticated;
revoke all on public.cities from anon, authenticated;
grant select on public.cities to anon, authenticated;
revoke all on public.concerts from anon, authenticated;
grant select on public.concerts to anon, authenticated;
grant insert, update, delete on public.concerts to authenticated;
