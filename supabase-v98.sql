-- GymClub 98: calendario en el perfil. Devuelve solo los días que alguien ha entrenado (sin ejercicios ni kilos).
-- Pegar entero en Supabase → SQL Editor → Run.

create or replace function public.dias_entreno(u uuid, desde date default current_date - 400) returns setof date
language sql stable security definer set search_path = ''
as $$
  select distinct (s.doc->>'fecha')::date
  from public.sesiones s
  where s.usuario = $1 and s.id <> '_ajustes' and s.doc is not null
    and s.doc->>'fecha' ~ '^\d{4}-\d{2}-\d{2}$'
    and (s.doc->>'fecha')::date between greatest($2, current_date - 800) and current_date + 1
    and not public.hay_bloqueo($1)
    and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(s.doc->'ejercicios') = 'array' then s.doc->'ejercicios' else '[]'::jsonb end) e
                where jsonb_typeof(e->'sets') = 'array' and jsonb_array_length(e->'sets') > 0)
  order by 1;
$$;
revoke execute on function public.dias_entreno(uuid, date) from public, anon;
grant execute on function public.dias_entreno(uuid, date) to authenticated;
notify pgrst, 'reload schema';
