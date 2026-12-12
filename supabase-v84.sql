-- GymClub 84: arreglo urgente. La columna «para» de comentarios apuntaba a perfiles igual que «usuario»,
-- y la API ya no sabía cuál usar para poner el nombre en los comentarios: el feed dejaba de cargar.
-- Se quita esa segunda relación (el dato se queda igual). Pegar en Supabase → SQL Editor → Run.
alter table public.comentarios drop constraint if exists comentarios_para_fkey;
notify pgrst, 'reload schema';
