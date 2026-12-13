-- GymClub 112: medición propia, sin cookies ni terceros. Qué se usa, cuánta gente vuelve y cuánto se entrena.
-- Solo el administrador ve las cifras, y siempre agregadas. Los eventos se borran con la cuenta.
-- Pegar entero en Supabase → SQL Editor → Run.

create table if not exists public.eventos (
  id bigint generated always as identity primary key,
  usuario uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  nombre text not null check (nombre ~ '^[a-z_]{2,30}$'),
  creado timestamptz not null default now()
);
create index if not exists eventos_creado on public.eventos (creado);
create index if not exists eventos_usuario on public.eventos (usuario, creado);
alter table public.eventos enable row level security;
drop policy if exists "apuntar evento" on public.eventos;
create policy "apuntar evento" on public.eventos for insert to authenticated with check (usuario = (select auth.uid()));
-- nadie lee eventos directamente: solo las cifras agregadas de abajo

create or replace function public.admin_metricas() returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare r jsonb;
begin
  if (select auth.uid()) <> 'c61a90cb-1fe2-4a4a-bd92-005937218ed9' then raise exception 'solo admin'; end if;
  with
  -- activo = abrió la app o guardó un entreno ese día
  act as (
    select usuario, (creado at time zone 'Europe/Madrid')::date as dia from public.eventos
    union
    select usuario, (s.doc->>'fecha')::date from public.sesiones s
    where s.id <> '_ajustes' and s.doc->>'fecha' ~ '^\d{4}-\d{2}-\d{2}$' and (s.doc->>'fecha')::date >= current_date - 120
  ),
  hoy as (select (now() at time zone 'Europe/Madrid')::date as d),
  semanas as (select generate_series(0, 11) as k),
  altas as (select id, (creado at time zone 'Europe/Madrid')::date as dia from public.perfiles)
  select jsonb_build_object(
    'usuarios', (select count(*) from public.perfiles),
    'nuevos7', (select count(*) from altas, hoy where dia > hoy.d - 7),
    'nuevos30', (select count(*) from altas, hoy where dia > hoy.d - 30),
    'dau', (select count(distinct usuario) from act, hoy where dia = hoy.d),
    'wau', (select count(distinct usuario) from act, hoy where dia > hoy.d - 7),
    'mau', (select count(distinct usuario) from act, hoy where dia > hoy.d - 30),
    'entrenos7', (select count(*) from public.sesiones s, hoy where s.id <> '_ajustes' and s.doc->>'fecha' ~ '^\d{4}-\d{2}-\d{2}$' and (s.doc->>'fecha')::date > hoy.d - 7
                  and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(s.doc->'ejercicios') = 'array' then s.doc->'ejercicios' else '[]'::jsonb end) e where jsonb_array_length(coalesce(e->'sets', '[]'::jsonb)) > 0)),
    'publicaciones7', (select count(*) from public.publicaciones, hoy where (creado at time zone 'Europe/Madrid')::date > hoy.d - 7),
    'con_foto7', (select count(distinct p.id) from public.publicaciones p join public.medios m on m.publicacion = p.id, hoy where (p.creado at time zone 'Europe/Madrid')::date > hoy.d - 7),
    'fuerzas7', (select count(*) from public.fuerzas, hoy where (creado at time zone 'Europe/Madrid')::date > hoy.d - 7),
    'comentarios7', (select count(*) from public.comentarios, hoy where (creado at time zone 'Europe/Madrid')::date > hoy.d - 7),
    -- activos por semana (las últimas 12)
    'semanas', (select jsonb_agg(jsonb_build_object('desde', hoy.d - 7 * k - 6, 'activos', (select count(distinct usuario) from act where dia between hoy.d - 7 * k - 6 and hoy.d - 7 * k),
                'altas', (select count(*) from altas where dia between hoy.d - 7 * k - 6 and hoy.d - 7 * k)) order by k desc) from semanas, hoy),
    -- retención: de los que se dieron de alta cada semana, cuántos siguen activos 1, 2 y 4 semanas después
    'cohortes', (select coalesce(jsonb_agg(c order by c->>'semana' desc), '[]'::jsonb) from (
        select jsonb_build_object('semana', w, 'altas', count(*),
          's1', count(*) filter (where exists (select 1 from act where act.usuario = a.id and act.dia between w + 7 and w + 13)),
          's2', count(*) filter (where exists (select 1 from act where act.usuario = a.id and act.dia between w + 14 and w + 20)),
          's4', count(*) filter (where exists (select 1 from act where act.usuario = a.id and act.dia between w + 28 and w + 34))) as c
        from (select id, (dia - ((extract(isodow from dia)::int) - 1))::date as w from altas, hoy where dia > hoy.d - 84) a group by w) t),
    -- qué funciones se usan (últimos 30 días): veces y personas distintas
    'funciones', (select coalesce(jsonb_agg(jsonb_build_object('nombre', nombre, 'veces', n, 'personas', p) order by p desc), '[]'::jsonb) from (
        select nombre, count(*) as n, count(distinct usuario) as p from public.eventos, hoy where (creado at time zone 'Europe/Madrid')::date > hoy.d - 30 group by nombre) f)
  ) into r;
  return r;
end;
$$;
revoke execute on function public.admin_metricas() from public, anon;
grant execute on function public.admin_metricas() to authenticated;
notify pgrst, 'reload schema';
