-- GymClub 82: retos entre amigos. Se puntúa en el servidor con los entrenos guardados, como los rankings.
-- Pegar entero en Supabase → SQL Editor → Run.

create table if not exists public.retos (
  id uuid primary key default gen_random_uuid(),
  creador uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  titulo text not null check (char_length(btrim(titulo)) between 3 and 60),
  tipo text not null check (tipo in ('kg', 'kg_ej', 'entrenos', 'series')),
  ejercicio text check (char_length(ejercicio) <= 40),
  inicio date not null,
  fin date not null,
  creado timestamptz not null default now(),
  check (fin >= inicio and fin <= inicio + 62),
  check (tipo <> 'kg_ej' or char_length(btrim(ejercicio)) >= 3)
);
create table if not exists public.reto_gente (
  id uuid primary key default gen_random_uuid(),
  reto uuid not null references public.retos (id) on delete cascade,
  usuario uuid not null references public.perfiles (id) on delete cascade,
  estado text not null default 'invitado' check (estado in ('invitado', 'dentro')),
  creado timestamptz not null default now(),
  unique (reto, usuario)
);
create index if not exists reto_gente_usuario on public.reto_gente (usuario);
alter table public.retos enable row level security;
alter table public.reto_gente enable row level security;

-- ¿está esta persona en el reto (creador, dentro o invitada)? Sin pasar por las políticas, para no darles vueltas
create or replace function public.en_reto(r uuid) returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.retos x where x.id = $1 and x.creador = (select auth.uid()))
          or exists (select 1 from public.reto_gente g where g.reto = $1 and g.usuario = (select auth.uid())); $$;
revoke execute on function public.en_reto(uuid) from public, anon;
grant execute on function public.en_reto(uuid) to authenticated;

drop policy if exists "ver retos" on public.retos;
drop policy if exists "crear reto" on public.retos;
drop policy if exists "borrar reto" on public.retos;
create policy "ver retos" on public.retos for select to authenticated using (public.en_reto(id));
create policy "crear reto" on public.retos for insert to authenticated with check (creador = (select auth.uid()) and inicio >= current_date - 1);
create policy "borrar reto" on public.retos for delete to authenticated using (creador = (select auth.uid()));

drop policy if exists "ver gente reto" on public.reto_gente;
drop policy if exists "invitar reto" on public.reto_gente;
drop policy if exists "aceptar reto" on public.reto_gente;
drop policy if exists "salir reto" on public.reto_gente;
create policy "ver gente reto" on public.reto_gente for select to authenticated using (public.en_reto(reto));
-- invita el creador (y se apunta a sí mismo como dentro), sin colarse a nadie bloqueado
create policy "invitar reto" on public.reto_gente for insert to authenticated with check (
  exists (select 1 from public.retos x where x.id = reto and x.creador = (select auth.uid()) and x.fin >= current_date)
  and (usuario = (select auth.uid()) or (estado = 'invitado' and not public.hay_bloqueo(usuario))));
create policy "aceptar reto" on public.reto_gente for update to authenticated using (usuario = (select auth.uid())) with check (usuario = (select auth.uid()));
create policy "salir reto" on public.reto_gente for delete to authenticated using (
  usuario = (select auth.uid()) or exists (select 1 from public.retos x where x.id = reto and x.creador = (select auth.uid())));

-- marcador: para cada participante, lo que lleva según sus entrenos guardados
create or replace function public.marcador_reto(r uuid) returns table (usuario uuid, valor numeric)
language sql stable security definer set search_path = ''
as $$
  with x as (select * from public.retos where id = $1 and public.en_reto($1)),
  gente as (select g.usuario from public.reto_gente g, x where g.reto = x.id and g.estado = 'dentro'),
  ses as (
    select s.usuario, s.id, s.doc from public.sesiones s, x
    where s.usuario in (select gente.usuario from gente) and s.doc is not null and s.id <> '_ajustes' and s.doc->>'importada' is null
      and s.doc->>'fecha' ~ '^\d{4}-\d{2}-\d{2}$' and (s.doc->>'fecha')::date between x.inicio and x.fin
  ),
  sets as (
    select ses.usuario, ses.id,
      translate(lower(coalesce(e.v->>'nombre', '')), 'áéíóúüñ', 'aeiouun') as nombre,
      case when jsonb_typeof(z.v->'peso') = 'number' then (z.v->>'peso')::numeric else -1 end as peso,
      case when jsonb_typeof(z.v->'reps') = 'number' then (z.v->>'reps')::numeric else -1 end as reps
    from ses
    cross join lateral jsonb_array_elements(case when jsonb_typeof(ses.doc->'ejercicios') = 'array' then ses.doc->'ejercicios' else '[]'::jsonb end) e(v)
    cross join lateral jsonb_array_elements(case when jsonb_typeof(e.v->'sets') = 'array' then e.v->'sets' else '[]'::jsonb end) z(v)
  ),
  validos as (
    select sets.* from sets, x where sets.peso between 0 and 500 and sets.reps between 1 and 100
      and (x.tipo <> 'kg_ej' or sets.nombre like '%' || translate(lower(btrim(x.ejercicio)), 'áéíóúüñ', 'aeiouun') || '%')
  )
  select g.usuario, coalesce((
    select case x.tipo when 'entrenos' then count(distinct v.id) when 'series' then count(*) else sum(v.peso * v.reps) end
    from validos v where v.usuario = g.usuario), 0)
  from gente g, x
$$;
revoke execute on function public.marcador_reto(uuid) from public, anon;
grant execute on function public.marcador_reto(uuid) to authenticated;

-- aviso al que invitan
create or replace function privado.t_reto() returns trigger language plpgsql security definer set search_path = ''
as $$
declare x record;
begin
  if new.estado = 'invitado' then
    select creador, titulo into x from public.retos where id = new.reto;
    if x.creador <> new.usuario then perform privado.avisar(new.usuario, privado.nombre(x.creador) || ' te reta', x.titulo); end if;
  end if;
  return new;
end;
$$;
drop trigger if exists aviso_reto on public.reto_gente;
create trigger aviso_reto after insert on public.reto_gente for each row execute function privado.t_reto();

notify pgrst, 'reload schema';
