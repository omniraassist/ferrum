-- Ferrum: entrenos guardados en privado (solo los ve quien los sube).
-- Pegar entero en Supabase → SQL Editor → Run.

alter table public.publicaciones add column if not exists privada boolean not null default false;

-- el servidor no entrega a nadie más lo privado: ni el entreno, ni sus fotos, comentarios o fuerzas
drop policy "leer publicaciones" on public.publicaciones;
create policy "leer publicaciones" on public.publicaciones for select to authenticated
  using (not privada or usuario = (select auth.uid()));

-- estas comprobaciones ven publicaciones con los permisos de quien mira, así que heredan la regla de arriba
drop policy "ver medios" on public.medios;
create policy "ver medios" on public.medios for select to authenticated using (
  usuario = (select auth.uid()) or (not oculto and exists (select 1 from public.publicaciones p where p.id = publicacion)));
drop policy "leer comentarios" on public.comentarios;
create policy "leer comentarios" on public.comentarios for select to authenticated using (
  usuario = (select auth.uid()) or exists (select 1 from public.publicaciones p where p.id = publicacion));
drop policy "leer fuerzas" on public.fuerzas;
create policy "leer fuerzas" on public.fuerzas for select to authenticated using (
  usuario = (select auth.uid()) or exists (select 1 from public.publicaciones p where p.id = publicacion));

notify pgrst, 'reload schema';
