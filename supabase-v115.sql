-- GymClub 115: contadores de seguidores calculados en el servidor, para no descargar todos los seguimientos.
-- Pegar entero en Supabase → SQL Editor → Run.
create index if not exists seguimientos_seguidor on public.seguimientos (seguidor);
create or replace function public.contadores_seg() returns table (usuario uuid, seguidores int, siguiendo int)
language sql stable security definer set search_path = ''
as $$
  select p.id,
         (select count(*) from public.seguimientos s where s.seguido = p.id and s.aceptado)::int,
         (select count(*) from public.seguimientos s where s.seguidor = p.id and s.aceptado)::int
  from public.perfiles p;
$$;
revoke execute on function public.contadores_seg() from public, anon;
grant execute on function public.contadores_seg() to authenticated;
notify pgrst, 'reload schema';
