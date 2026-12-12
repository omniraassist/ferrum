-- GymClub 89: panel de moderación para el administrador.
-- Pegar en Supabase → SQL Editor → Run.

-- el administrador puede ver una foto aunque esté oculta, para revisarla
create or replace function public.media_visible(nombre text) returns boolean language sql stable security definer set search_path = ''
as $$
  select (select auth.uid()) = 'c61a90cb-1fe2-4a4a-bd92-005937218ed9'
      or exists (select 1 from public.medios m join public.publicaciones p on p.id = m.publicacion
                 where m.ruta = $1 and not m.oculto and (not p.privada or p.usuario = (select auth.uid()))
                   and ((select auth.uid()) is null or not public.hay_bloqueo(p.usuario)))
      or exists (select 1 from public.perfiles f where f.avatar = $1)
      or exists (select 1 from public.clubes c where c.foto = $1);
$$;

-- lo denunciado, solo para el administrador
create or replace function public.admin_denuncias() returns jsonb language plpgsql stable security definer set search_path = ''
as $$
begin
  if (select auth.uid()) <> 'c61a90cb-1fe2-4a4a-bd92-005937218ed9' then raise exception 'solo admin'; end if;
  return jsonb_build_object(
    'medios', coalesce((select jsonb_agg(x order by x->>'ultima' desc) from (
      select jsonb_build_object('id', m.id, 'ruta', m.ruta, 'tipo', m.tipo, 'oculto', m.oculto, 'usuario', m.usuario, 'nombre', f.nombre,
        'titulo', p.titulo, 'n', count(d.*), 'ultima', max(d.creado)) as x
      from public.denuncias d join public.medios m on m.id = d.medio join public.perfiles f on f.id = m.usuario join public.publicaciones p on p.id = m.publicacion
      group by m.id, f.nombre, p.titulo) t), '[]'::jsonb),
    'usuarios', coalesce((select jsonb_agg(x order by x->>'ultima' desc) from (
      select jsonb_build_object('id', f.id, 'nombre', f.nombre, 'n', count(d.*), 'motivos', jsonb_agg(d.motivo) filter (where d.motivo is not null), 'ultima', max(d.creado)) as x
      from public.denuncias_usuario d join public.perfiles f on f.id = d.denunciado group by f.id, f.nombre) t), '[]'::jsonb));
end;
$$;

-- decidir: ocultar o mostrar una foto, o descartar sus denuncias o las de una persona
create or replace function public.admin_moderar(tipo text, ref uuid, accion text) returns void language plpgsql security definer set search_path = ''
as $$
begin
  if (select auth.uid()) <> 'c61a90cb-1fe2-4a4a-bd92-005937218ed9' then raise exception 'solo admin'; end if;
  if tipo = 'medio' then
    if accion = 'ocultar' then update public.medios set oculto = true where id = ref;
    elsif accion = 'mostrar' then update public.medios set oculto = false where id = ref; delete from public.denuncias where medio = ref;
    elsif accion = 'descartar' then delete from public.denuncias where medio = ref; end if;
  elsif tipo = 'usuario' and accion = 'descartar' then delete from public.denuncias_usuario where denunciado = ref;
  end if;
end;
$$;
revoke execute on function public.admin_denuncias(), public.admin_moderar(text, uuid, text) from public, anon;
grant execute on function public.admin_denuncias(), public.admin_moderar(text, uuid, text) to authenticated;
notify pgrst, 'reload schema';
