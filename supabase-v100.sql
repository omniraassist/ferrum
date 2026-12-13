-- GymClub 100: qué figura usar en las ilustraciones de cada persona (hombre o mujer).
-- Pegar entero en Supabase → SQL Editor → Run.
alter table public.perfiles add column if not exists cuerpo text check (cuerpo in ('h', 'm'));
notify pgrst, 'reload schema';
