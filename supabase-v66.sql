-- Ferrum 66: quedadas, etiquetar compañeros y enlaces para compartir.
-- Pegar entero en Supabase → SQL Editor → Run. Va después de supabase-privado.sql.

-- ¿Quién entrena hoy? Solo lo ve la gente a la que sigue quien lo publica: dónde y a qué hora estás no es público.
create table public.quedadas (
  id uuid primary key default gen_random_uuid(),
  usuario uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  fecha date not null,
  hora text not null check (hora ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  gym text check (char_length(gym) <= 60),
  nota text check (char_length(nota) <= 80),
  creado timestamptz not null default now(),
  unique (usuario, fecha)
);
create table public.quedada_gente (
  id uuid primary key default gen_random_uuid(),
  quedada uuid not null references public.quedadas (id) on delete cascade,
  usuario uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  creado timestamptz not null default now(),
  unique (quedada, usuario)
);
alter table public.quedadas enable row level security;
alter table public.quedada_gente enable row level security;
create policy "ver quedadas" on public.quedadas for select to authenticated using (
  usuario = (select auth.uid())
  or (exists (select 1 from public.seguimientos s where s.seguidor = quedadas.usuario and s.seguido = (select auth.uid())) and not public.hay_bloqueo(usuario)));
create policy "crear quedada" on public.quedadas for insert to authenticated with check (usuario = (select auth.uid()) and fecha between current_date - 1 and current_date + 7);
create policy "cambiar quedada" on public.quedadas for update to authenticated using (usuario = (select auth.uid())) with check (usuario = (select auth.uid()));
create policy "borrar quedada" on public.quedadas for delete to authenticated using (usuario = (select auth.uid()));
create policy "ver apuntados" on public.quedada_gente for select to authenticated using (exists (select 1 from public.quedadas q where q.id = quedada));
create policy "apuntarme" on public.quedada_gente for insert to authenticated with check (usuario = (select auth.uid()) and exists (select 1 from public.quedadas q where q.id = quedada and q.usuario <> (select auth.uid())));
create policy "desapuntarme" on public.quedada_gente for delete to authenticated using (usuario = (select auth.uid()));

create function privado.t_quedada() returns trigger language plpgsql security definer set search_path = ''
as $$
declare q record;
begin
  select usuario, hora into q from public.quedadas where id = new.quedada;
  perform privado.avisar(q.usuario, privado.nombre(new.usuario) || ' entrena contigo', 'Se apunta a las ' || q.hora);
  return new;
end;
$$;
create trigger aviso_quedada after insert on public.quedada_gente for each row execute function privado.t_quedada();
select cron.schedule('ferrum-quedadas', '30 3 * * *', 'delete from public.quedadas where fecha < current_date - 2');

-- etiquetar a quien entrena contigo; la persona etiquetada puede quitarse
create table public.etiquetas (
  id uuid primary key default gen_random_uuid(),
  publicacion uuid not null references public.publicaciones (id) on delete cascade,
  usuario uuid not null references public.perfiles (id) on delete cascade,
  creado timestamptz not null default now(),
  unique (publicacion, usuario)
);
create index etiquetas_usuario on public.etiquetas (usuario);
alter table public.etiquetas enable row level security;
create policy "ver etiquetas" on public.etiquetas for select to authenticated using (exists (select 1 from public.publicaciones p where p.id = publicacion));
create policy "etiquetar" on public.etiquetas for insert to authenticated with check (
  usuario <> (select auth.uid()) and not public.hay_bloqueo(usuario)
  and exists (select 1 from public.publicaciones p where p.id = publicacion and p.usuario = (select auth.uid())));
create policy "quitar etiqueta" on public.etiquetas for delete to authenticated using (
  usuario = (select auth.uid()) or exists (select 1 from public.publicaciones p where p.id = publicacion and p.usuario = (select auth.uid())));

create function privado.t_etiqueta() returns trigger language plpgsql security definer set search_path = ''
as $$
declare p record;
begin
  select usuario, titulo, privada into p from public.publicaciones where id = new.publicacion;
  if not p.privada then perform privado.avisar(new.usuario, privado.nombre(p.usuario) || ' te ha etiquetado', p.titulo); end if;
  return new;
end;
$$;
create trigger aviso_etiqueta after insert on public.etiquetas for each row execute function privado.t_etiqueta();

-- enlaces: quien no tiene cuenta ve un entreno o un perfil público, solo si conoce su enlace
create function public.ver_enlace(tipo text, ref uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select case tipo
  when 'e' then (
    select jsonb_build_object('usuario', p.usuario, 'nombre', f.nombre, 'avatar', f.avatar, 'titulo', p.titulo, 'fecha', p.fecha, 'creado', p.creado, 'datos', p.datos,
      'fuerzas', (select count(*) from public.fuerzas z where z.publicacion = p.id),
      'medios', coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'ruta', m.ruta, 'tipo', m.tipo) order by m.creado) from public.medios m where m.publicacion = p.id and not m.oculto), '[]'::jsonb))
    from public.publicaciones p join public.perfiles f on f.id = p.usuario where p.id = ref and not p.privada)
  when 'u' then (
    select jsonb_build_object('usuario', f.id, 'nombre', f.nombre, 'avatar', f.avatar, 'arroba', f.arroba, 'bio', f.bio, 'gimnasio', f.gimnasio, 'nivel', f.resumen->'nivel', 'em', f.resumen->'em', 'ses', f.resumen->'ses',
      'seguidores', (select count(*) from public.seguimientos s where s.seguido = f.id))
    from public.perfiles f where f.id = ref)
  end;
$$;
revoke execute on function public.ver_enlace(text, uuid) from public;
grant execute on function public.ver_enlace(text, uuid) to anon, authenticated;

notify pgrst, 'reload schema';
