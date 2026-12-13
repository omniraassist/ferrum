-- GymClub 109: «Entrenasteis juntos» y Leyenda del gimnasio.
-- Pegar entero en Supabase → SQL Editor → Run.

-- de quién es cada sesión, cuándo y dónde (el gimnasio de la sesión o, si no lo tiene, el del perfil)
create or replace function privado.ses_lugar(s public.sesiones) returns table (fecha date, ini bigint, fin bigint, gym text)
language sql stable security definer set search_path = ''
as $$
  select (s.doc->>'fecha')::date,
         coalesce(case when s.doc->>'inicio' ~ '^\d{10,15}$' then (s.doc->>'inicio')::bigint end, case when s.doc->>'creada' ~ '^\d{10,15}$' then (s.doc->>'creada')::bigint end, s.ts),
         coalesce(case when s.doc->>'fin' ~ '^\d{10,15}$' then (s.doc->>'fin')::bigint end, coalesce(case when s.doc->>'inicio' ~ '^\d{10,15}$' then (s.doc->>'inicio')::bigint end, s.ts) + 90 * 60000),
         lower(btrim(coalesce(nullif(s.doc->>'gym', ''), (select p.gimnasio from public.perfiles p where p.id = s.usuario))));
$$;

-- gente que sigues y te sigue, que entrenó en tu gimnasio a la vez que tú (al menos 20 minutos juntos)
create or replace function public.juntos(ses text) returns table (usuario uuid, nombre text)
language sql stable security definer set search_path = ''
as $$
  with mia as (
    select l.* from public.sesiones s, privado.ses_lugar(s) l
    where s.usuario = (select auth.uid()) and s.id = $1 and s.doc->>'fecha' ~ '^\d{4}-\d{2}-\d{2}$'
  ), mutuos as (
    select a.seguido as u from public.seguimientos a
    join public.seguimientos b on b.seguidor = a.seguido and b.seguido = a.seguidor
    where a.seguidor = (select auth.uid())
  )
  select distinct s.usuario, p.nombre
  from mia, public.sesiones s join mutuos m on m.u = s.usuario join public.perfiles p on p.id = s.usuario,
       privado.ses_lugar(s) l
  where s.id <> '_ajustes' and s.doc->>'fecha' ~ '^\d{4}-\d{2}-\d{2}$' and s.doc->>'fecha' = mia.fecha::text
    and mia.gym is not null and l.gym = mia.gym
    and least(l.fin, mia.fin) - greatest(l.ini, mia.ini) >= 20 * 60000
    and not public.hay_bloqueo(s.usuario);
$$;

-- leyenda del gimnasio: quién ha entrenado más días ahí en los últimos 90
create or replace function public.leyenda_gym(g text) returns table (usuario uuid, nombre text, dias int)
language sql stable security definer set search_path = ''
as $$
  select s.usuario, p.nombre, count(distinct l.fecha)::int as dias
  from public.sesiones s join public.perfiles p on p.id = s.usuario, privado.ses_lugar(s) l
  where s.id <> '_ajustes' and s.doc->>'fecha' ~ '^\d{4}-\d{2}-\d{2}$'
    and (s.doc->>'fecha')::date between current_date - 90 and current_date
    and l.gym = lower(btrim($1))
    and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(s.doc->'ejercicios') = 'array' then s.doc->'ejercicios' else '[]'::jsonb end) e
                where jsonb_typeof(e->'sets') = 'array' and jsonb_array_length(e->'sets') > 0)
    and not public.hay_bloqueo(s.usuario)
  group by s.usuario, p.nombre
  order by dias desc, min(l.ini)
  limit 10;
$$;

revoke execute on function public.juntos(text), public.leyenda_gym(text) from public, anon;
grant execute on function public.juntos(text), public.leyenda_gym(text) to authenticated;
revoke execute on function privado.ses_lugar(public.sesiones) from public, anon, authenticated;
notify pgrst, 'reload schema';
