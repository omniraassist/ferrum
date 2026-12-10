-- Ferrum: se acaban las divisiones. Todo el mundo en la misma; los rivales de la semana siguen.
-- Pegar entero en Supabase → SQL Editor → Run, al publicar la versión 61.
update public.ligas set liga = 0, cambio = 0;

create or replace function privado.cerrar_semana() returns void language plpgsql security definer set search_path = ''
as $$
declare s date := privado.lunes() - 7;
begin
  update public.ligas l set ganados = ganados + 1
  from public.perfiles yo, public.perfiles el
  where yo.id = l.usuario and el.id = l.rival and l.semana = s and privado.xp(yo.resumen, s) > privado.xp(el.resumen, s);
  perform privado.asignar_rivales();
end;
$$;

-- fotos de sesión: de 40 a 200 archivos por persona
drop policy "subir media propia" on storage.objects;
create policy "subir media propia" on storage.objects for insert to authenticated with check (
  bucket_id = 'media'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and (select count(*) from storage.objects o where o.bucket_id = 'media' and (storage.foldername(o.name))[1] = (select auth.uid())::text) < 200
);
