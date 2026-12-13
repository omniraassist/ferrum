-- GymClub 97: historias de 24 horas dentro de la app, quién las ve y quién les da fuerza.
-- Pegar entero en Supabase → SQL Editor → Run.

create table if not exists public.historias (
  id uuid primary key default gen_random_uuid(),
  usuario uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  ruta text not null check (char_length(ruta) <= 200),
  tipo text not null default 'foto' check (tipo in ('foto', 'video')),
  pegatina jsonb check (pg_column_size(pegatina) < 2000),
  creado timestamptz not null default now(),
  expira timestamptz not null default now() + interval '24 hours'
);
create index if not exists historias_expira on public.historias (expira);
create index if not exists historias_usuario on public.historias (usuario, creado);
alter table public.historias enable row level security;
drop policy if exists "ver historias" on public.historias;
drop policy if exists "subir historia" on public.historias;
drop policy if exists "borrar historia" on public.historias;
create policy "ver historias" on public.historias for select to authenticated
  using (usuario = (select auth.uid()) or (expira > now() and not public.hay_bloqueo(usuario)));
create policy "subir historia" on public.historias for insert to authenticated
  with check (usuario = (select auth.uid()) and ruta like (select auth.uid())::text || '/%' and expira <= now() + interval '25 hours');
create policy "borrar historia" on public.historias for delete to authenticated
  using (usuario = (select auth.uid()) or (select auth.uid()) = 'c61a90cb-1fe2-4a4a-bd92-005937218ed9');

-- quién ha visto cada historia y si le ha dado fuerza (lo ve quien la vio y el dueño de la historia)
create table if not exists public.historia_vistas (
  historia uuid not null references public.historias (id) on delete cascade,
  usuario uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  creado timestamptz not null default now(),
  fuerza boolean not null default false,
  fuerza_en timestamptz,
  primary key (historia, usuario)
);
alter table public.historia_vistas enable row level security;
drop policy if exists "ver vistas" on public.historia_vistas;
drop policy if exists "marcar vista" on public.historia_vistas;
drop policy if exists "cambiar vista" on public.historia_vistas;
create policy "ver vistas" on public.historia_vistas for select to authenticated
  using (usuario = (select auth.uid()) or exists (select 1 from public.historias h where h.id = historia and h.usuario = (select auth.uid())));
create policy "marcar vista" on public.historia_vistas for insert to authenticated with check (usuario = (select auth.uid()));
create policy "cambiar vista" on public.historia_vistas for update to authenticated using (usuario = (select auth.uid())) with check (usuario = (select auth.uid()));

-- aviso al dueño cuando alguien le da fuerza a su historia
create or replace function privado.t_historia_fuerza() returns trigger language plpgsql security definer set search_path = ''
as $$
declare d uuid;
begin
  if new.fuerza and (tg_op = 'INSERT' or not old.fuerza) then
    select usuario into d from public.historias where id = new.historia;
    if d is not null and d <> new.usuario then
      perform privado.avisar(d, 'Fuerza', coalesce((select nombre from public.perfiles where id = new.usuario), 'Alguien') || ' le ha dado fuerza a tu historia');
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists historia_fuerza on public.historia_vistas;
create trigger historia_fuerza after insert or update of fuerza on public.historia_vistas for each row execute function privado.t_historia_fuerza();

-- las fotos de las historias se pueden ver mientras la historia esté viva
create or replace function public.media_visible(nombre text) returns boolean language sql stable security definer set search_path = ''
as $$
  select (select auth.uid()) = 'c61a90cb-1fe2-4a4a-bd92-005937218ed9'
      or exists (select 1 from public.medios m join public.publicaciones p on p.id = m.publicacion
                 where m.ruta = $1 and not m.oculto and (not p.privada or p.usuario = (select auth.uid()))
                   and ((select auth.uid()) is null or not public.hay_bloqueo(p.usuario)))
      or exists (select 1 from public.perfiles f where f.avatar = $1)
      or exists (select 1 from public.clubes c where c.foto = $1)
      or exists (select 1 from public.historias h where h.ruta = $1 and (h.usuario = (select auth.uid()) or (h.expira > now() and not public.hay_bloqueo(h.usuario))));
$$;

notify pgrst, 'reload schema';
