-- GymClub 140: foto de portada en el perfil (la banda negra de arriba).
-- Pegar entero en Supabase → SQL Editor → Run.
alter table public.perfiles add column if not exists portada text check (portada is null or char_length(portada) <= 200);

-- las portadas se ven como las fotos de perfil: cualquiera con la app
create or replace function public.media_visible(nombre text) returns boolean language sql stable security definer set search_path = ''
as $$
  select (select auth.uid()) = 'c61a90cb-1fe2-4a4a-bd92-005937218ed9'
      or exists (select 1 from public.medios m join public.publicaciones p on p.id = m.publicacion
                 where m.ruta = $1 and not m.oculto and (not p.privada or p.usuario = (select auth.uid()))
                   and ((select auth.uid()) is null or (not public.hay_bloqueo(p.usuario) and public.puede_ver(p.usuario))))
      or exists (select 1 from public.perfiles f where f.avatar = $1 or f.portada = $1)
      or exists (select 1 from public.clubes c where c.foto = $1)
      or exists (select 1 from public.historias h where h.ruta = $1 and (h.usuario = (select auth.uid()) or (h.expira > now() and not public.hay_bloqueo(h.usuario) and public.puede_ver(h.usuario))));
$$;
notify pgrst, 'reload schema';
