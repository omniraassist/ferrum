-- Pegar entero en Supabase → SQL Editor → Run. Incluye lo de la v149 (si ya lo pegaste, no pasa nada).
-- v149: mensajes a cualquiera. Ya no hace falta seguirse; solo lo impide un bloqueo (en cualquier sentido).
create or replace function public.puede_escribir(otro uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select otro <> (select auth.uid()) and not public.hay_bloqueo(otro)
     and exists (select 1 from public.perfiles p where p.id = otro);
$$;
revoke execute on function public.puede_escribir(uuid) from public, anon;
grant execute on function public.puede_escribir(uuid) to authenticated;

-- v149 (2): mensajes como en Instagram: reacciones, responder a un mensaje, enviar un entreno y solicitudes.
alter table public.mensajes add column if not exists reaccion text;
alter table public.mensajes add column if not exists responde uuid references public.mensajes (id) on delete set null;
alter table public.mensajes add column if not exists publicacion uuid references public.publicaciones (id) on delete set null;
alter table public.mensajes drop constraint if exists mensajes_texto_check;
alter table public.mensajes drop constraint if exists mensaje_con_algo;
alter table public.mensajes add constraint mensaje_con_algo check (char_length(texto) <= 1000 and (char_length(texto) >= 1 or publicacion is not null));
alter table public.mensajes drop constraint if exists reaccion_corta;
alter table public.mensajes add constraint reaccion_corta check (reaccion is null or char_length(reaccion) between 1 and 8);
-- del mensaje que te llega solo puedes cambiar «leído» y tu reacción
revoke update on public.mensajes from authenticated;
grant update (leido, reaccion) on public.mensajes to authenticated;

-- la bandeja sabe si ya has contestado alguna vez (si no, y no sigues a esa persona, es una solicitud)
drop function if exists public.bandeja();
create function public.bandeja() returns table (otro uuid, nombre text, avatar text, texto text, creado timestamptz, mio boolean, sin_leer int, contestado boolean, publicacion uuid)
language sql stable set search_path = ''
as $$
  select distinct on (x.otro) x.otro, p.nombre, p.avatar, x.texto, x.creado, x.de = (select auth.uid()),
    (select count(*)::int from public.mensajes y where y.de = x.otro and y.para = (select auth.uid()) and y.leido is null),
    exists (select 1 from public.mensajes z where z.de = (select auth.uid()) and z.para = x.otro),
    x.publicacion
  from (select case when m.de = (select auth.uid()) then m.para else m.de end as otro, m.* from public.mensajes m
        where m.de = (select auth.uid()) or m.para = (select auth.uid())) x
  join public.perfiles p on p.id = x.otro
  where not public.hay_bloqueo(x.otro)
  order by x.otro, x.creado desc;
$$;
grant execute on function public.bandeja() to authenticated;

create or replace function privado.t_mensaje() returns trigger language plpgsql security definer set search_path = ''
as $$
declare n text := coalesce((select nombre from public.perfiles where id = new.de), 'Alguien');
begin
  perform privado.avisar(new.para,
    n || case when new.historia is not null then ' ha respondido a tu historia' when new.publicacion is not null then ' te ha enviado un entreno' else ' te ha escrito' end,
    left(coalesce(nullif(new.texto, ''), 'Toca para verlo'), 140));
  return new;
end;
$$;
-- aviso cuando reaccionan a tu mensaje
create or replace function privado.t_mensaje_reac() returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.reaccion is not null and new.reaccion is distinct from old.reaccion then
    perform privado.avisar(new.de, coalesce((select nombre from public.perfiles where id = new.para), 'Alguien') || ' ha reaccionado ' || new.reaccion || ' a tu mensaje', left(new.texto, 140));
  end if;
  return new;
end;
$$;
drop trigger if exists aviso_mensaje_reac on public.mensajes;
create trigger aviso_mensaje_reac after update of reaccion on public.mensajes for each row execute function privado.t_mensaje_reac();


-- v151: retos por el chat. Un mensaje puede llevar un reto (el reto ya avisa al invitado por su cuenta).
alter table public.mensajes add column if not exists reto uuid references public.retos (id) on delete set null;
alter table public.mensajes drop constraint if exists mensaje_con_algo;
alter table public.mensajes add constraint mensaje_con_algo check (char_length(texto) <= 1000 and (char_length(texto) >= 1 or publicacion is not null or reto is not null));

drop policy if exists "escribir mensajes" on public.mensajes;
create policy "escribir mensajes" on public.mensajes for insert to authenticated
  with check (de = (select auth.uid()) and public.puede_escribir(para)
    and (reto is null or exists (select 1 from public.retos x where x.id = reto and x.creador = (select auth.uid()))));

drop function if exists public.bandeja();
create function public.bandeja() returns table (otro uuid, nombre text, avatar text, texto text, creado timestamptz, mio boolean, sin_leer int, contestado boolean, publicacion uuid, reto uuid)
language sql stable set search_path = ''
as $$
  select distinct on (x.otro) x.otro, p.nombre, p.avatar, x.texto, x.creado, x.de = (select auth.uid()),
    (select count(*)::int from public.mensajes y where y.de = x.otro and y.para = (select auth.uid()) and y.leido is null),
    exists (select 1 from public.mensajes z where z.de = (select auth.uid()) and z.para = x.otro),
    x.publicacion, x.reto
  from (select case when m.de = (select auth.uid()) then m.para else m.de end as otro, m.* from public.mensajes m
        where m.de = (select auth.uid()) or m.para = (select auth.uid())) x
  join public.perfiles p on p.id = x.otro
  where not public.hay_bloqueo(x.otro)
  order by x.otro, x.creado desc;
$$;
grant execute on function public.bandeja() to authenticated;

create or replace function privado.t_mensaje() returns trigger language plpgsql security definer set search_path = ''
as $$
declare n text := coalesce((select nombre from public.perfiles where id = new.de), 'Alguien');
begin
  if new.reto is not null then return new; end if;
  perform privado.avisar(new.para,
    n || case when new.historia is not null then ' ha respondido a tu historia' when new.publicacion is not null then ' te ha enviado un entreno' else ' te ha escrito' end,
    left(coalesce(nullif(new.texto, ''), 'Toca para verlo'), 140));
  return new;
end;
$$;

notify pgrst, 'reload schema';
