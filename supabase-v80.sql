-- GymClub 80: panel para gimnasios. El staff publica avisos para sus socios y pone el reto del mes con premio.
-- Pegar entero en Supabase → SQL Editor → Run.

create table if not exists public.avisos_gym (
  id uuid primary key default gen_random_uuid(),
  gym text not null check (char_length(gym) between 1 and 60),
  autor uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  texto text not null check (char_length(btrim(texto)) between 1 and 280),
  creado timestamptz not null default now(),
  hasta date not null default current_date + 7 check (hasta <= current_date + 60)
);
create index if not exists avisos_gym_gym on public.avisos_gym (gym, hasta);
alter table public.avisos_gym enable row level security;
drop policy if exists "ver avisos gym" on public.avisos_gym;
drop policy if exists "publicar aviso gym" on public.avisos_gym;
drop policy if exists "borrar aviso gym" on public.avisos_gym;
create policy "ver avisos gym" on public.avisos_gym for select to authenticated using (true);
create policy "publicar aviso gym" on public.avisos_gym for insert to authenticated with check (autor = (select auth.uid()) and public.es_staff(gym));
create policy "borrar aviso gym" on public.avisos_gym for delete to authenticated using (public.es_staff(gym));

create table if not exists public.retos_gym (
  gym text not null check (char_length(gym) between 1 and 60),
  mes text not null check (mes ~ '^\d{4}-\d{2}$'),
  meta numeric not null check (meta between 1000 and 100000000),
  premio text check (char_length(premio) <= 120),
  autor uuid default auth.uid() references public.perfiles (id) on delete set null,
  primary key (gym, mes)
);
alter table public.retos_gym enable row level security;
drop policy if exists "ver retos gym" on public.retos_gym;
drop policy if exists "poner reto gym" on public.retos_gym;
drop policy if exists "cambiar reto gym" on public.retos_gym;
drop policy if exists "quitar reto gym" on public.retos_gym;
create policy "ver retos gym" on public.retos_gym for select to authenticated using (true);
create policy "poner reto gym" on public.retos_gym for insert to authenticated with check (public.es_staff(gym));
create policy "cambiar reto gym" on public.retos_gym for update to authenticated using (public.es_staff(gym)) with check (public.es_staff(gym));
create policy "quitar reto gym" on public.retos_gym for delete to authenticated using (public.es_staff(gym));

-- cada aviso llega como notificación a los socios de ese gimnasio
create or replace function privado.t_aviso_gym() returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  perform privado.avisar(p.id, 'Aviso de tu gimnasio', left(new.texto, 120))
  from public.perfiles p where p.gimnasio = new.gym and p.id <> new.autor;
  return new;
end;
$$;
drop trigger if exists aviso_gym on public.avisos_gym;
create trigger aviso_gym after insert on public.avisos_gym for each row execute function privado.t_aviso_gym();

notify pgrst, 'reload schema';
