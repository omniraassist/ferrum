-- GymClub 110: cuenta privada. Quien te sigue queda pendiente hasta que lo aceptas;
-- mientras, no ve tus entrenos, fotos, historias ni calendario.
-- Pegar entero en Supabase → SQL Editor → Run (después del 109).

alter table public.perfiles add column if not exists privada boolean not null default false;
alter table public.seguimientos add column if not exists aceptado boolean not null default true;

-- ¿puede quien mira ver lo de esta persona?
create or replace function public.puede_ver(u uuid) returns boolean language sql stable security definer set search_path = ''
as $$
  select $1 = (select auth.uid())
      or not coalesce((select f.privada from public.perfiles f where f.id = $1), false)
      or exists (select 1 from public.seguimientos s where s.seguidor = (select auth.uid()) and s.seguido = $1 and s.aceptado);
$$;

-- seguir una cuenta privada deja la solicitud pendiente
create or replace function privado.t_seguir_pendiente() returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  new.aceptado := not coalesce((select f.privada from public.perfiles f where f.id = new.seguido), false);
  return new;
end;
$$;
drop trigger if exists seguir_pendiente on public.seguimientos;
create trigger seguir_pendiente before insert on public.seguimientos for each row execute function privado.t_seguir_pendiente();

-- avisos: «te sigue» o «quiere seguirte», y «ha aceptado tu solicitud»
create or replace function privado.t_seguir() returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.aceptado then perform privado.avisar(new.seguido, privado.nombre(new.seguidor) || ' te sigue', 'Entra a ver su perfil');
  else perform privado.avisar(new.seguido, privado.nombre(new.seguidor) || ' quiere seguirte', 'Acepta o rechaza la solicitud'); end if;
  return new;
end;
$$;
create or replace function privado.t_aceptar() returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  perform privado.avisar(new.seguidor, privado.nombre(new.seguido) || ' ha aceptado tu solicitud', 'Ya puedes ver sus entrenos');
  return new;
end;
$$;
drop trigger if exists aviso_aceptar on public.seguimientos;
create trigger aviso_aceptar after update of aceptado on public.seguimientos for each row when (new.aceptado and not old.aceptado) execute function privado.t_aceptar();

-- el dueño acepta (cambia aceptado) o rechaza / quita seguidores (borra)
drop policy if exists "aceptar seguidor" on public.seguimientos;
create policy "aceptar seguidor" on public.seguimientos for update to authenticated using (seguido = (select auth.uid())) with check (seguido = (select auth.uid()));
drop policy if exists "dejar de seguir" on public.seguimientos;
create policy "dejar de seguir" on public.seguimientos for delete to authenticated using (seguidor = (select auth.uid()) or seguido = (select auth.uid()));

-- si la cuenta vuelve a ser pública, se aceptan las solicitudes pendientes
create or replace function privado.t_publica() returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  update public.seguimientos set aceptado = true where seguido = new.id and not aceptado;
  return new;
end;
$$;
drop trigger if exists cuenta_publica on public.perfiles;
create trigger cuenta_publica after update of privada on public.perfiles for each row when (old.privada and not new.privada) execute function privado.t_publica();

-- publicaciones (y con ellas sus fotos, comentarios y fuerzas): solo si puedes verlas
drop policy if exists "leer publicaciones" on public.publicaciones;
create policy "leer publicaciones" on public.publicaciones for select to authenticated
  using ((not privada or usuario = (select auth.uid())) and public.puede_ver(usuario));

-- historias
drop policy if exists "ver historias" on public.historias;
create policy "ver historias" on public.historias for select to authenticated
  using (usuario = (select auth.uid()) or (expira > now() and not public.hay_bloqueo(usuario) and public.puede_ver(usuario)));

-- fotos firmadas
create or replace function public.media_visible(nombre text) returns boolean language sql stable security definer set search_path = ''
as $$
  select (select auth.uid()) = 'c61a90cb-1fe2-4a4a-bd92-005937218ed9'
      or exists (select 1 from public.medios m join public.publicaciones p on p.id = m.publicacion
                 where m.ruta = $1 and not m.oculto and (not p.privada or p.usuario = (select auth.uid()))
                   and ((select auth.uid()) is null or (not public.hay_bloqueo(p.usuario) and public.puede_ver(p.usuario))))
      or exists (select 1 from public.perfiles f where f.avatar = $1)
      or exists (select 1 from public.clubes c where c.foto = $1)
      or exists (select 1 from public.historias h where h.ruta = $1 and (h.usuario = (select auth.uid()) or (h.expira > now() and not public.hay_bloqueo(h.usuario) and public.puede_ver(h.usuario))));
$$;

-- calendario
create or replace function public.dias_entreno(u uuid, desde date default current_date - 400) returns setof date
language sql stable security definer set search_path = ''
as $$
  select distinct (s.doc->>'fecha')::date
  from public.sesiones s
  where s.usuario = $1 and s.id <> '_ajustes' and s.doc is not null
    and s.doc->>'fecha' ~ '^\d{4}-\d{2}-\d{2}$'
    and (s.doc->>'fecha')::date between greatest($2, current_date - 800) and current_date + 1
    and not public.hay_bloqueo($1) and public.puede_ver($1)
    and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(s.doc->'ejercicios') = 'array' then s.doc->'ejercicios' else '[]'::jsonb end) e
                where jsonb_typeof(e->'sets') = 'array' and jsonb_array_length(e->'sets') > 0)
  order by 1;
$$;

-- leyenda: las cuentas privadas solo salen a quien puede verlas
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
    and not public.hay_bloqueo(s.usuario) and public.puede_ver(s.usuario)
  group by s.usuario, p.nombre
  order by dias desc, min(l.ini)
  limit 10;
$$;

-- «entrenasteis juntos»: solo seguimientos aceptados en los dos sentidos
create or replace function public.juntos(ses text) returns table (usuario uuid, nombre text)
language sql stable security definer set search_path = ''
as $$
  with mia as (
    select l.* from public.sesiones s, privado.ses_lugar(s) l
    where s.usuario = (select auth.uid()) and s.id = $1 and s.doc->>'fecha' ~ '^\d{4}-\d{2}-\d{2}$'
  ), mutuos as (
    select a.seguido as u from public.seguimientos a
    join public.seguimientos b on b.seguidor = a.seguido and b.seguido = a.seguidor and b.aceptado
    where a.seguidor = (select auth.uid()) and a.aceptado
  )
  select distinct s.usuario, p.nombre
  from mia, public.sesiones s join mutuos m on m.u = s.usuario join public.perfiles p on p.id = s.usuario,
       privado.ses_lugar(s) l
  where s.id <> '_ajustes' and s.doc->>'fecha' ~ '^\d{4}-\d{2}-\d{2}$' and s.doc->>'fecha' = mia.fecha::text
    and mia.gym is not null and l.gym = mia.gym
    and least(l.fin, mia.fin) - greatest(l.ini, mia.ini) >= 20 * 60000
    and not public.hay_bloqueo(s.usuario);
$$;

revoke execute on function public.puede_ver(uuid) from public, anon;
grant execute on function public.puede_ver(uuid) to authenticated;
notify pgrst, 'reload schema';
