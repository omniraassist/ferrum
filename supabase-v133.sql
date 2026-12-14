-- GymClub 133: ranking de kilos por semana, mes o año. El servidor guarda también los kilos del año.
-- Pegar entero en Supabase → SQL Editor → Run.

alter table public.stats add column if not exists anio text;
alter table public.stats add column if not exists vol_anio numeric not null default 0;

create or replace function privado.recalcular(u uuid) returns void language plpgsql security definer set search_path = ''
as $$
declare
  l date := date_trunc('week', now() at time zone 'Europe/Madrid')::date;
  m text := to_char(now() at time zone 'Europe/Madrid', 'YYYY-MM');
  y text := to_char(now() at time zone 'Europe/Madrid', 'YYYY');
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
  insert into public.stats as st (usuario, semana, vol_sem, series_sem, ses_sem, xps_sem, xps_ant, mes, vol_mes, anio, vol_anio, ses, actualizado)
  select u, l,
    coalesce(sum(t.vol) filter (where t.fecha >= l), 0), coalesce(sum(t.n) filter (where t.fecha >= l), 0), count(*) filter (where t.fecha >= l),
    coalesce(sum(t.xp) filter (where t.fecha >= l), 0), coalesce(sum(t.xp) filter (where t.fecha >= l - 7 and t.fecha < l), 0),
    m, coalesce(sum(t.vol) filter (where to_char(t.fecha, 'YYYY-MM') = m), 0), y, coalesce(sum(t.vol) filter (where to_char(t.fecha, 'YYYY') = y), 0), count(*), now()
  from t
  on conflict (usuario) do update set semana = excluded.semana, vol_sem = excluded.vol_sem, series_sem = excluded.series_sem, ses_sem = excluded.ses_sem,
    xps_sem = excluded.xps_sem, xps_ant = excluded.xps_ant, mes = excluded.mes, vol_mes = excluded.vol_mes, anio = excluded.anio, vol_anio = excluded.vol_anio, ses = excluded.ses, actualizado = excluded.actualizado;
end;
$$;

-- rellena el año de todos con sus entrenos ya guardados
do $$ declare r record; begin for r in select distinct usuario from public.sesiones loop perform privado.recalcular(r.usuario); end loop; end $$;

notify pgrst, 'reload schema';
