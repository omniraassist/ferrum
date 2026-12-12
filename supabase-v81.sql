-- GymClub 81: responder a comentarios y mencionar con @.
-- Pegar entero en Supabase → SQL Editor → Run.

alter table public.comentarios
  add column if not exists respuesta_a uuid references public.comentarios (id) on delete cascade,
  add column if not exists para uuid;  -- sin clave hacia perfiles: con dos, la API no sabe cuál usar (ver v84)
create index if not exists comentarios_para on public.comentarios (para) where para is not null;

-- avisos: a quien le responden y a quien mencionan con @ (sin repetir, sin avisarse a uno mismo ni a quien te bloquea)
create or replace function privado.t_mencion() returns trigger language plpgsql security definer set search_path = ''
as $$
declare dueno uuid; quien text := privado.nombre(new.usuario);
begin
  select usuario into dueno from public.publicaciones where id = new.publicacion;
  if new.para is not null and new.para <> new.usuario and new.para is distinct from dueno then
    perform privado.avisar(new.para, quien || ' te ha respondido', left(new.texto, 120));
  end if;
  perform privado.avisar(p.id, quien || ' te ha mencionado', left(new.texto, 120))
  from public.perfiles p
  where p.arroba in (select lower(m[1]) from regexp_matches(new.texto, '@([A-Za-z0-9_]{3,20})', 'g') m)
    and p.id <> new.usuario and p.id is distinct from new.para and p.id is distinct from dueno
    and not exists (select 1 from public.bloqueos b where (b.bloqueador = p.id and b.bloqueado = new.usuario) or (b.bloqueador = new.usuario and b.bloqueado = p.id));
  return new;
end;
$$;
drop trigger if exists aviso_mencion on public.comentarios;
create trigger aviso_mencion after insert on public.comentarios for each row execute function privado.t_mencion();

notify pgrst, 'reload schema';
