-- GymClub 69: el servidor calcula los números que compiten (kilos y puntos de la semana, kilos del mes).
-- Hasta ahora cada móvil subía los suyos. Ahora salen de los entrenos guardados, con límites de lo humanamente posible.
-- Pegar entero en Supabase → SQL Editor → Run. Va después de supabase-v66.sql.

create table if not exists public.stats (
  usuario uuid primary key references auth.users (id) on delete cascade,
  semana date, vol_sem numeric not null default 0, series_sem integer not null default 0, ses_sem integer not null default 0, xps_sem integer not null default 0,
  xps_ant integer not null default 0, mes text, vol_mes numeric not null default 0, ses integer not null default 0,
  actualizado timestamptz not null default now()
);
alter table public.stats enable row level security;
drop policy if exists "leer stats" on public.stats;
create policy "leer stats" on public.stats for select to authenticated using (true);
-- nadie escribe aquí desde fuera: solo la función de abajo

create or replace function privado.recalcular(u uuid) returns void language plpgsql security definer set search_path = ''
as $$
declare
  l date := date_trunc('week', now() at time zone 'Europe/Madrid')::date;
  m text := to_char(now() at time zone 'Europe/Madrid', 'YYYY-MM');
begin
  with ses as (
    select s.id, (s.doc->>'fecha')::date as fecha,
      case when s.doc->>'creada' ~ '^\d{1,15}$' then (s.doc->>'creada')::bigint else s.ts end as orden,
      s.doc->>'fin' is not null as fin,
      coalesce(s.doc->'desafio'->'res'->>'ganado', '') = 'true' as ganado,
      s.doc
    from public.sesiones s
    where s.usuario = u and s.doc is not null and s.id <> '_ajustes' and s.doc->>'importada' is null
      and s.doc->>'fecha' ~ '^\d{4}-\d{2}-\d{2}$' and (s.doc->>'fecha')::date between date '2020-01-01' and current_date + 1
  ), sets as (
    select ses.id, ses.fecha, ses.orden, e.o as eo, x.o as xo, coalesce(e.v->>'clave', '') as clave,
      case when jsonb_typeof(x.v->'peso') = 'number' then (x.v->>'peso')::numeric else -1 end as peso,
      case when jsonb_typeof(x.v->'reps') = 'number' then (x.v->>'reps')::numeric else -1 end as reps,
      coalesce(x.v->>'tipo', '') in ('c', 'a') as previa
    from ses
    cross join lateral jsonb_array_elements(case when jsonb_typeof(ses.doc->'ejercicios') = 'array' then ses.doc->'ejercicios' else '[]'::jsonb end) with ordinality e(v, o)
    cross join lateral jsonb_array_elements(case when jsonb_typeof(e.v->'sets') = 'array' then e.v->'sets' else '[]'::jsonb end) with ordinality x(v, o)
  ), validos as (
    -- lo que no cabe en un gimnasio no cuenta: más de 500 kg o de 100 repeticiones en una serie
    select * from sets where peso between 0 and 500 and reps between 1 and 100
  ), marcas as (
    select v.*, not v.previa and v.peso > max(case when v.previa then null else v.peso end)
      over (partition by v.clave order by v.fecha, v.orden, v.eo, v.xo rows between unbounded preceding and 1 preceding) as pr
    from validos v
  ), por_ses as (
    select k.id, k.fecha, least(count(*), 150) as n, least(sum(k.peso * k.reps), 150000) as vol, count(*) filter (where k.pr) as recs
    from marcas k group by k.id, k.fecha
  ), t as (
    select p.*, s.fin, s.ganado, least(p.n, 150) * 10 + case when s.fin then 100 else 0 end + least(p.recs, 30) * 150 + case when s.ganado then 300 else 0 end as xp
    from por_ses p join ses s on s.id = p.id
  )
  insert into public.stats as st (usuario, semana, vol_sem, series_sem, ses_sem, xps_sem, xps_ant, mes, vol_mes, ses, actualizado)
  select u, l,
    coalesce(sum(t.vol) filter (where t.fecha >= l), 0), coalesce(sum(t.n) filter (where t.fecha >= l), 0), count(*) filter (where t.fecha >= l),
    coalesce(sum(t.xp) filter (where t.fecha >= l), 0), coalesce(sum(t.xp) filter (where t.fecha >= l - 7 and t.fecha < l), 0),
    m, coalesce(sum(t.vol) filter (where to_char(t.fecha, 'YYYY-MM') = m), 0), count(*), now()
  from t
  on conflict (usuario) do update set semana = excluded.semana, vol_sem = excluded.vol_sem, series_sem = excluded.series_sem, ses_sem = excluded.ses_sem,
    xps_sem = excluded.xps_sem, xps_ant = excluded.xps_ant, mes = excluded.mes, vol_mes = excluded.vol_mes, ses = excluded.ses, actualizado = excluded.actualizado;
end;
$$;

-- se recalcula cada vez que un móvil sube o borra entrenos
create or replace function privado.t_stats() returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  perform privado.recalcular(c.usuario) from (select distinct usuario from cambiadas) c;
  return null;
end;
$$;
drop trigger if exists stats_alta on public.sesiones;
drop trigger if exists stats_cambio on public.sesiones;
drop trigger if exists stats_baja on public.sesiones;
create trigger stats_alta after insert on public.sesiones referencing new table as cambiadas for each statement execute function privado.t_stats();
create trigger stats_cambio after update on public.sesiones referencing new table as cambiadas for each statement execute function privado.t_stats();
create trigger stats_baja after delete on public.sesiones referencing old table as cambiadas for each statement execute function privado.t_stats();

-- puntos de una semana según el servidor
create or replace function privado.xpu(u uuid, s date) returns integer language sql stable security definer set search_path = ''
as $$ select coalesce((select case when st.semana = s then st.xps_sem when st.semana = s + 7 then st.xps_ant else 0 end from public.stats st where st.usuario = u), 0); $$;

-- rival de la semana y cierre: ya no se fían del resumen que sube cada móvil
create or replace function privado.asignar_rivales() returns void language plpgsql security definer set search_path = ''
as $$
declare s date := privado.lunes();
begin
  with o as (
    select l.usuario, row_number() over w as rn, lead(l.usuario) over w as sig, lag(l.usuario) over w as ant, first_value(l.usuario) over w as primero
    from public.ligas l
    window w as (order by privado.xpu(l.usuario, s - 7) desc, l.usuario)
  )
  update public.ligas l set semana = s,
    rival = case when o.rn % 2 = 1 then coalesce(o.sig, nullif(o.primero, o.usuario)) else o.ant end
  from o where o.usuario = l.usuario;
  perform privado.avisar(l.usuario, 'Tu rival de la semana', privado.nombre(l.rival) || '. Gana quien sume más puntos.')
  from public.ligas l where l.rival is not null;
end;
$$;
create or replace function privado.cerrar_semana() returns void language plpgsql security definer set search_path = ''
as $$
declare s date := privado.lunes() - 7;
begin
  update public.ligas l set ganados = ganados + 1
  where l.semana = s and l.rival is not null and privado.xpu(l.usuario, s) > privado.xpu(l.rival, s);
  perform privado.asignar_rivales();
end;
$$;

-- primera pasada con todos los entrenos que ya hay
select privado.recalcular(x.usuario) from (select distinct usuario from public.sesiones) x;
notify pgrst, 'reload schema';
