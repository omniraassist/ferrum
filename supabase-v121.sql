-- GymClub 121: ARREGLO subir fotos y vídeos («infinite recursion detected in policy for relation objects»).
-- La regla de subida contaba tus archivos consultando la propia tabla de archivos y entraba en bucle.
-- Ahora la cuenta la hace una función aparte. Pegar entero en Supabase → SQL Editor → Run.

create or replace function public.mis_archivos_media() returns int language sql stable security definer set search_path = ''
as $$
  select count(*)::int from storage.objects o
  where o.bucket_id = 'media' and (storage.foldername(o.name))[1] = (select auth.uid())::text;
$$;
revoke execute on function public.mis_archivos_media() from public, anon;
grant execute on function public.mis_archivos_media() to authenticated;

drop policy if exists "subir media propia" on storage.objects;
create policy "subir media propia" on storage.objects for insert to authenticated with check (
  bucket_id = 'media'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and public.mis_archivos_media() < 300
);
