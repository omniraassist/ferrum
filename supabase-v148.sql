-- v148: mensajes privados.
-- Puedes escribir a quien sigues o a quien te sigue (siempre que no haya un bloqueo entre los dos).
-- Las respuestas a historias también entran en el chat.
create table if not exists public.mensajes (
  id uuid primary key default gen_random_uuid(),
  de uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  para uuid not null references public.perfiles (id) on delete cascade,
  texto text not null check (char_length(texto) between 1 and 1000),
  historia uuid references public.historias (id) on delete set null,
  creado timestamptz not null default now(),
  leido timestamptz,
  check (de <> para)
);
create index if not exists mensajes_de_para on public.mensajes (de, para, creado desc);
create index if not exists mensajes_para_leido on public.mensajes (para, leido);
alter table public.mensajes enable row level security;

create or replace function public.puede_escribir(otro uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select otro <> (select auth.uid()) and not public.hay_bloqueo(otro) and exists (
    select 1 from public.seguimientos s
    where ((s.seguidor = (select auth.uid()) and s.seguido = otro) or (s.seguido = (select auth.uid()) and s.seguidor = otro))
      and s.aceptado is not false);
$$;
revoke execute on function public.puede_escribir(uuid) from public, anon;
grant execute on function public.puede_escribir(uuid) to authenticated;

drop policy if exists "ver mis mensajes" on public.mensajes;
drop policy if exists "escribir mensajes" on public.mensajes;
drop policy if exists "marcar leidos" on public.mensajes;
drop policy if exists "borrar mis mensajes" on public.mensajes;
create policy "ver mis mensajes" on public.mensajes for select to authenticated
  using (de = (select auth.uid()) or para = (select auth.uid()));
create policy "escribir mensajes" on public.mensajes for insert to authenticated
  with check (de = (select auth.uid()) and public.puede_escribir(para));
create policy "marcar leidos" on public.mensajes for update to authenticated
  using (para = (select auth.uid())) with check (para = (select auth.uid()));
create policy "borrar mis mensajes" on public.mensajes for delete to authenticated
  using (de = (select auth.uid()));
-- de un mensaje recibido solo se puede cambiar «leído»
revoke update on public.mensajes from authenticated;
grant update (leido) on public.mensajes to authenticated;

-- la bandeja: la última línea de cada conversación y cuántos sin leer
create or replace function public.bandeja() returns table (otro uuid, nombre text, avatar text, texto text, creado timestamptz, mio boolean, sin_leer int)
language sql stable set search_path = ''
as $$
  select distinct on (x.otro) x.otro, p.nombre, p.avatar, x.texto, x.creado, x.de = (select auth.uid()),
    (select count(*)::int from public.mensajes y where y.de = x.otro and y.para = (select auth.uid()) and y.leido is null)
  from (select case when m.de = (select auth.uid()) then m.para else m.de end as otro, m.* from public.mensajes m
        where m.de = (select auth.uid()) or m.para = (select auth.uid())) x
  join public.perfiles p on p.id = x.otro
  where not public.hay_bloqueo(x.otro)
  order by x.otro, x.creado desc;
$$;
grant execute on function public.bandeja() to authenticated;

-- aviso al que recibe
create or replace function privado.t_mensaje() returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  perform privado.avisar(new.para,
    coalesce((select nombre from public.perfiles where id = new.de), 'Alguien') || case when new.historia is not null then ' ha respondido a tu historia' else ' te ha escrito' end,
    left(new.texto, 140));
  return new;
end;
$$;
drop trigger if exists aviso_mensaje on public.mensajes;
create trigger aviso_mensaje after insert on public.mensajes for each row execute function privado.t_mensaje();

-- responder a una historia deja también el mensaje en el chat (el aviso lo manda el mensaje)
create or replace function privado.t_historia_resp() returns trigger language plpgsql security definer set search_path = ''
as $$
declare d uuid;
begin
  if new.respuesta is not null and (tg_op = 'INSERT' or old.respuesta is distinct from new.respuesta) then
    select usuario into d from public.historias where id = new.historia;
    if d is not null and d <> new.usuario and not public.hay_bloqueo(d) then
      insert into public.mensajes (de, para, texto, historia) values (new.usuario, d, new.respuesta, new.historia);
    end if;
  end if;
  return new;
end;
$$;

-- por si aún no se había pegado el de la v145: columnas de respuesta y disparador
alter table public.historia_vistas add column if not exists respuesta text;
alter table public.historia_vistas add column if not exists respuesta_en timestamptz;
alter table public.historia_vistas drop constraint if exists respuesta_corta;
alter table public.historia_vistas add constraint respuesta_corta check (respuesta is null or char_length(respuesta) between 1 and 200);
drop trigger if exists historia_resp on public.historia_vistas;
create trigger historia_resp after insert or update of respuesta on public.historia_vistas for each row execute function privado.t_historia_resp();

notify pgrst, 'reload schema';
