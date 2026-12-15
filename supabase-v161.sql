-- v161: crear un reto daba error 403.
-- La regla para ver un reto (en_reto) no ve el reto que se está creando en ese mismo momento,
-- así que al pedirlo de vuelta tras crearlo se rechazaba. Quien lo crea siempre puede verlo.
drop policy if exists "ver retos" on public.retos;
create policy "ver retos" on public.retos for select to authenticated
  using (creador = (select auth.uid()) or public.en_reto(id));

notify pgrst, 'reload schema';
