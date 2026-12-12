-- GymClub 87: recordatorios. Rutina del día cada mañana y resumen de la semana los lunes.
-- Solo a quien tiene los avisos activados y no los ha apagado en Ajustes. Pegar en Supabase → SQL Editor → Run.

-- ¿ha apagado los recordatorios? Se guarda en sus ajustes privados
create or replace function privado.quiere_recordatorios(u uuid) returns boolean language sql stable security definer set search_path = ''
as $$ select coalesce((select s.doc->>'recordatorios' from public.sesiones s where s.usuario = $1 and s.id = '_ajustes'), 'si') <> 'no'; $$;

-- 9:00: «Hoy te toca…» si tiene rutina para hoy y aún no ha entrenado
create or replace function privado.recordar_rutina() returns void language plpgsql security definer set search_path = ''
as $$
declare hoy date := (now() at time zone 'Europe/Madrid')::date; dia int := extract(isodow from (now() at time zone 'Europe/Madrid'))::int - 1; x record;
begin
  for x in
    select a.usuario, (select r->>'nombre' from jsonb_array_elements(case when jsonb_typeof(a.doc->'rutinas') = 'array' then a.doc->'rutinas' else '[]'::jsonb end) r
                       where jsonb_typeof(r->'dias') = 'array' and r->'dias' @> to_jsonb(dia) limit 1) as rutina
    from public.sesiones a
    where a.id = '_ajustes' and exists (select 1 from public.suscripciones su where su.usuario = a.usuario)
  loop
    continue when x.rutina is null or not privado.quiere_recordatorios(x.usuario);
    continue when exists (select 1 from public.sesiones s where s.usuario = x.usuario and s.id <> '_ajustes' and s.doc->>'fecha' = hoy::text);
    perform privado.avisar(x.usuario, 'Hoy te toca ' || left(x.rutina, 40), 'Tu rutina está lista en Entrenar');
  end loop;
end;
$$;

-- lunes 9:00: cómo fue la semana pasada (con los números que calcula el servidor)
create or replace function privado.resumen_semana() returns void language plpgsql security definer set search_path = ''
as $$
declare s date := privado.lunes() - 7; x record;
begin
  for x in
    select su.usuario, count(distinct ses.id) as n,
      coalesce(sum(case when jsonb_typeof(z.v->'peso') = 'number' and jsonb_typeof(z.v->'reps') = 'number'
                         and (z.v->>'peso')::numeric between 0 and 500 and (z.v->>'reps')::numeric between 1 and 100
                    then (z.v->>'peso')::numeric * (z.v->>'reps')::numeric end), 0) as kg
    from (select distinct usuario from public.suscripciones) su
    join public.sesiones ses on ses.usuario = su.usuario and ses.id <> '_ajustes' and ses.doc->>'importada' is null
      and ses.doc->>'fecha' ~ '^\d{4}-\d{2}-\d{2}$' and (ses.doc->>'fecha')::date between s and s + 6
    cross join lateral jsonb_array_elements(case when jsonb_typeof(ses.doc->'ejercicios') = 'array' then ses.doc->'ejercicios' else '[]'::jsonb end) e(v)
    cross join lateral jsonb_array_elements(case when jsonb_typeof(e.v->'sets') = 'array' then e.v->'sets' else '[]'::jsonb end) z(v)
    group by su.usuario
  loop
    continue when not privado.quiere_recordatorios(x.usuario);
    perform privado.avisar(x.usuario, 'Tu semana: ' || x.n || case when x.n = 1 then ' entreno' else ' entrenos' end,
      to_char(round(x.kg), 'FM999G999G999') || ' kg movidos. Ábrela en Progreso y súbela a tu story.');
  end loop;
end;
$$;

-- en UTC: 8:00 es las 9:00 en invierno en España
select cron.schedule('gymclub-rutina-del-dia', '0 8 * * *', 'select privado.recordar_rutina()');
select cron.schedule('gymclub-resumen-semana', '0 8 * * 1', 'select privado.resumen_semana()');
