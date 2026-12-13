-- GymClub 118: fijar publicaciones en el perfil, fuerza a los comentarios y elegir qué avisos te llegan.
-- Pegar entero en Supabase → SQL Editor → Run.

-- 1. fijar hasta 3 publicaciones arriba del perfil
alter table public.publicaciones add column if not exists fijada timestamptz;
create or replace function privado.t_max_fijadas() returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.fijada is not null and (old.fijada is null) and
     (select count(*) from public.publicaciones where usuario = new.usuario and fijada is not null and id <> new.id) >= 3 then
    raise exception 'Como mucho 3 publicaciones fijadas';
  end if;
  return new;
end;
$$;
drop trigger if exists max_fijadas on public.publicaciones;
create trigger max_fijadas before update of fijada on public.publicaciones for each row execute function privado.t_max_fijadas();

-- 2. fuerza a los comentarios
create table if not exists public.fuerzas_com (
  comentario uuid not null references public.comentarios (id) on delete cascade,
  usuario uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  creado timestamptz not null default now(),
  primary key (comentario, usuario)
);
alter table public.fuerzas_com enable row level security;
drop policy if exists "ver fuerzas com" on public.fuerzas_com;
drop policy if exists "dar fuerza com" on public.fuerzas_com;
drop policy if exists "quitar fuerza com" on public.fuerzas_com;
create policy "ver fuerzas com" on public.fuerzas_com for select to authenticated using (exists (select 1 from public.comentarios c where c.id = comentario));
create policy "dar fuerza com" on public.fuerzas_com for insert to authenticated with check (usuario = (select auth.uid()));
create policy "quitar fuerza com" on public.fuerzas_com for delete to authenticated using (usuario = (select auth.uid()));

-- 3. qué avisos te llegan: el envío de siempre queda detrás de un filtro con tus preferencias
alter table public.perfiles add column if not exists avisos_no text[] not null default '{}';
do $$
begin
  if not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'privado' and p.proname = 'avisar_envio') then
    alter function privado.avisar(uuid, text, text) rename to avisar_envio;
  end if;
end $$;
create or replace function privado.tipo_aviso(titulo text) returns text language sql immutable set search_path = ''
as $$
  select case
    when $1 ilike '%fuerza%' then 'fuerza'
    when $1 ilike '%comentado%' or $1 ilike '%respondido%' or $1 ilike '%mencionado%' or $1 ilike '%etiquetado%' then 'comentarios'
    when $1 ilike '%te sigue%' or $1 ilike '%quiere seguirte%' or $1 ilike '%aceptado tu solicitud%' then 'seguidores'
    when $1 ilike '%desafiado%' or $1 ilike '%superado tu sesión%' or $1 ilike '%no ha podido contigo%' or $1 ilike '%te reta%' or $1 ilike '%rival%' or $1 ilike '%corona%' then 'duelos'
    when $1 ilike 'Aviso de tu gimnasio%' then 'gimnasio'
    when $1 ilike '%racha%' or $1 ilike '%entrena contigo%' or $1 ilike '%faltas tú%' then 'rachas'
    else 'otros' end;
$$;
create or replace function privado.avisar(destino uuid, titulo text, cuerpo text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if privado.tipo_aviso(titulo) = any (coalesce((select avisos_no from public.perfiles where id = destino), '{}')) then return; end if;
  perform privado.avisar_envio(destino, titulo, cuerpo);
exception when others then null;
end;
$$;

notify pgrst, 'reload schema';
