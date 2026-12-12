-- GymClub 79: arreglo de las fotos de perfil y de clubs.
-- En la función de la versión 71, «nombre» chocaba con la columna nombre de perfiles y clubes,
-- así que nunca encontraba la foto y no dejaba verla. Ahora se usa el parámetro por posición ($1).
-- Pegar entero en Supabase → SQL Editor → Run.
create or replace function public.media_visible(nombre text) returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.medios m join public.publicaciones p on p.id = m.publicacion
                 where m.ruta = $1 and not m.oculto and (not p.privada or p.usuario = (select auth.uid()))
                   and ((select auth.uid()) is null or not public.hay_bloqueo(p.usuario)))
      or exists (select 1 from public.perfiles f where f.avatar = $1)
      or exists (select 1 from public.clubes c where c.foto = $1);
$$;
