-- v145: responder a una historia con un emoji o un mensaje corto.
-- La respuesta se guarda en la vista de esa persona (una por historia) y al dueño le llega un aviso.
alter table public.historia_vistas add column if not exists respuesta text;
alter table public.historia_vistas add column if not exists respuesta_en timestamptz;
alter table public.historia_vistas drop constraint if exists respuesta_corta;
alter table public.historia_vistas add constraint respuesta_corta check (respuesta is null or char_length(respuesta) between 1 and 200);

create or replace function privado.t_historia_resp() returns trigger language plpgsql security definer set search_path = ''
as $$
declare d uuid;
begin
  if new.respuesta is not null and (tg_op = 'INSERT' or old.respuesta is distinct from new.respuesta) then
    select usuario into d from public.historias where id = new.historia;
    if d is not null and d <> new.usuario and not public.hay_bloqueo(d) then
      perform privado.avisar(d, coalesce((select nombre from public.perfiles where id = new.usuario), 'Alguien') || ' ha respondido a tu historia', new.respuesta);
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists historia_resp on public.historia_vistas;
create trigger historia_resp after insert or update of respuesta on public.historia_vistas for each row execute function privado.t_historia_resp();

notify pgrst, 'reload schema';
