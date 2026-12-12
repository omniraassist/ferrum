-- GymClub 92: programas de entrenadores. Planes de varias semanas que un entrenador publica y la gente sigue día a día.
-- Pegar entero en Supabase → SQL Editor → Run.

-- quién es entrenador: lo decide el administrador (el staff de un gimnasio también puede publicar)
create table if not exists public.entrenadores (
  usuario uuid primary key references public.perfiles (id) on delete cascade,
  creado timestamptz not null default now()
);
alter table public.entrenadores enable row level security;
drop policy if exists "ver entrenadores" on public.entrenadores;
create policy "ver entrenadores" on public.entrenadores for select to authenticated using (true);

create or replace function public.es_entrenador() returns boolean language sql stable security definer set search_path = ''
as $$
  select (select auth.uid()) = 'c61a90cb-1fe2-4a4a-bd92-005937218ed9'
      or exists (select 1 from public.entrenadores e where e.usuario = (select auth.uid()))
      or exists (select 1 from public.staff s where s.usuario = (select auth.uid()));
$$;

create or replace function public.admin_entrenador(usuario_ uuid, poner boolean) returns void language plpgsql security definer set search_path = ''
as $$
begin
  if (select auth.uid()) <> 'c61a90cb-1fe2-4a4a-bd92-005937218ed9' then raise exception 'solo admin'; end if;
  if poner then insert into public.entrenadores (usuario) values ($1) on conflict do nothing;
  else delete from public.entrenadores where usuario = $1; end if;
end;
$$;

-- los programas: días con sus ejercicios, que se repiten las semanas que dure
create table if not exists public.programas (
  id uuid primary key default gen_random_uuid(),
  autor uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  titulo text not null check (char_length(btrim(titulo)) between 3 and 60),
  descripcion text check (char_length(descripcion) <= 600),
  nivel text not null default 'todos' check (nivel in ('empieza', 'medio', 'avanzado', 'todos')),
  semanas int not null check (semanas between 1 and 16),
  datos jsonb not null check (pg_column_size(datos) < 20000 and jsonb_typeof(datos -> 'dias') = 'array' and jsonb_array_length(datos -> 'dias') between 1 and 7),
  publicado boolean not null default true,
  creado timestamptz not null default now(),
  editado timestamptz not null default now()
);
create index if not exists programas_autor on public.programas (autor);
alter table public.programas enable row level security;
drop policy if exists "ver programas" on public.programas;
drop policy if exists "crear programa" on public.programas;
drop policy if exists "cambiar programa" on public.programas;
drop policy if exists "borrar programa" on public.programas;
create policy "ver programas" on public.programas for select to authenticated using (publicado or autor = (select auth.uid()));
create policy "crear programa" on public.programas for insert to authenticated with check (autor = (select auth.uid()) and public.es_entrenador());
create policy "cambiar programa" on public.programas for update to authenticated using (autor = (select auth.uid())) with check (autor = (select auth.uid()));
create policy "borrar programa" on public.programas for delete to authenticated
  using (autor = (select auth.uid()) or (select auth.uid()) = 'c61a90cb-1fe2-4a4a-bd92-005937218ed9');

-- quién sigue cada programa y por dónde va (lo ve él y el entrenador)
create table if not exists public.programa_alumnos (
  programa uuid not null references public.programas (id) on delete cascade,
  usuario uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  desde timestamptz not null default now(),
  hechos int not null default 0 check (hechos between 0 and 200),
  primary key (programa, usuario)
);
create index if not exists programa_alumnos_usuario on public.programa_alumnos (usuario);
alter table public.programa_alumnos enable row level security;
drop policy if exists "ver alumnos" on public.programa_alumnos;
drop policy if exists "apuntarse" on public.programa_alumnos;
drop policy if exists "avanzar" on public.programa_alumnos;
drop policy if exists "dejarlo" on public.programa_alumnos;
create policy "ver alumnos" on public.programa_alumnos for select to authenticated
  using (usuario = (select auth.uid()) or exists (select 1 from public.programas p where p.id = programa and p.autor = (select auth.uid())));
create policy "apuntarse" on public.programa_alumnos for insert to authenticated with check (usuario = (select auth.uid()));
create policy "avanzar" on public.programa_alumnos for update to authenticated using (usuario = (select auth.uid())) with check (usuario = (select auth.uid()));
create policy "dejarlo" on public.programa_alumnos for delete to authenticated using (usuario = (select auth.uid()));

-- cuánta gente sigue cada programa, sin enseñar quién
create or replace function public.programas_alumnos() returns table (programa uuid, n int) language sql stable security definer set search_path = ''
as $$ select a.programa, count(*)::int from public.programa_alumnos a group by a.programa; $$;

-- al entrenador le llega un aviso cuando alguien empieza su programa
create or replace function privado.t_programa_alumno() returns trigger language plpgsql security definer set search_path = ''
as $$
declare p record;
begin
  select autor, titulo into p from public.programas where id = new.programa;
  if p.autor is not null and p.autor <> new.usuario then
    perform privado.avisar(p.autor, 'Nuevo alumno', coalesce((select nombre from public.perfiles where id = new.usuario), 'Alguien') || ' empieza ' || p.titulo);
  end if;
  return new;
end;
$$;
drop trigger if exists programa_alumno on public.programa_alumnos;
create trigger programa_alumno after insert on public.programa_alumnos for each row execute function privado.t_programa_alumno();

revoke execute on function public.admin_entrenador(uuid, boolean), public.programas_alumnos(), public.es_entrenador() from public, anon;
grant execute on function public.admin_entrenador(uuid, boolean), public.programas_alumnos(), public.es_entrenador() to authenticated;
notify pgrst, 'reload schema';
