-- GymClub 122: la tabla donde la app guarda sus propios errores (nunca llegó a crearse).
-- Solo el administrador puede leerlos. Pegar entero en Supabase → SQL Editor → Run.
create table if not exists public.errores (
  id uuid primary key default gen_random_uuid(),
  usuario uuid not null default auth.uid() references auth.users (id) on delete cascade,
  version integer,
  vista text check (char_length(vista) <= 40),
  mensaje text not null check (char_length(mensaje) <= 500),
  pila text check (char_length(pila) <= 2000),
  creado timestamptz not null default now()
);
create index if not exists errores_creado on public.errores (creado desc);
alter table public.errores enable row level security;
drop policy if exists "avisar de un error" on public.errores;
drop policy if exists "admin lee errores" on public.errores;
drop policy if exists "admin borra errores" on public.errores;
create policy "avisar de un error" on public.errores for insert to authenticated with check (usuario = (select auth.uid()));
create policy "admin lee errores" on public.errores for select to authenticated using ((select auth.uid()) = 'c61a90cb-1fe2-4a4a-bd92-005937218ed9'::uuid);
create policy "admin borra errores" on public.errores for delete to authenticated using ((select auth.uid()) = 'c61a90cb-1fe2-4a4a-bd92-005937218ed9'::uuid);
notify pgrst, 'reload schema';
