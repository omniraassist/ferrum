-- GymClub 136: al tocar a alguien que está entrenando se ve qué ejercicios lleva.
-- Pegar entero en Supabase → SQL Editor → Run.
alter table public.entrenando add column if not exists detalle jsonb check (detalle is null or pg_column_size(detalle) < 4000);
notify pgrst, 'reload schema';
