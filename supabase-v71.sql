-- GymClub 71: las fotos dejan de ser públicas. Cada foto se sirve con un enlace firmado que caduca,
-- y el servidor solo lo firma para quien puede ver esa foto: lo de «Solo yo» lo ve solo su dueño.
-- Pegar entero en Supabase → SQL Editor → Run. Va después de supabase-v69.sql.

-- ¿puede quien pide esta foto verla? Fotos de entrenos visibles, fotos de perfil y de clubs
create or replace function public.media_visible(nombre text) returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.medios m join public.publicaciones p on p.id = m.publicacion
                 where m.ruta = nombre and not m.oculto and (not p.privada or p.usuario = (select auth.uid()))
                   and ((select auth.uid()) is null or not public.hay_bloqueo(p.usuario)))
      or exists (select 1 from public.perfiles f where f.avatar = nombre)
      or exists (select 1 from public.clubes c where c.foto = nombre);
$$;
revoke execute on function public.media_visible(text) from public;
grant execute on function public.media_visible(text) to anon, authenticated;

drop policy if exists "ver media" on storage.objects;
create policy "ver media" on storage.objects for select to anon, authenticated using (
  bucket_id = 'media' and ((storage.foldername(name))[1] = (select auth.uid())::text or public.media_visible(name)));

-- a partir de aquí la dirección pública deja de funcionar: solo valen los enlaces firmados
update storage.buckets set public = false where id = 'media';
