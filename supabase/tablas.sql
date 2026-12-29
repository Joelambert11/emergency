-- Emergency: notas, libretas, favoritos, anotaciones y revisiones de cada cuenta.
-- Se pega completo en Supabase, SQL Editor, y se ejecuta una vez. Repetirlo no borra nada.
-- Solo crea cosas que empiezan por "urg_": no toca las tablas de otras aplicaciones.
create table if not exists public.urg_datos (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  clave text not null check (length(clave) between 3 and 120),
  valor jsonb,
  borrado boolean not null default false,
  actualizado timestamptz not null,
  recibido timestamptz not null default clock_timestamp(),
  primary key (user_id, clave)
);
create index if not exists urg_datos_recibido on public.urg_datos (user_id, recibido, clave);

-- Gana siempre el cambio más reciente, aunque un celular sin señal suba el suyo después.
create or replace function public.urg_mas_reciente() returns trigger language plpgsql set search_path = '' as $$
begin
  new.actualizado := least(new.actualizado, clock_timestamp());
  if tg_op = 'UPDATE' and new.actualizado < old.actualizado then return null; end if;
  new.recibido := clock_timestamp();
  return new;
end $$;
drop trigger if exists urg_mas_reciente on public.urg_datos;
create trigger urg_mas_reciente before insert or update on public.urg_datos for each row execute function public.urg_mas_reciente();

-- Cada cuenta ve y cambia únicamente lo suyo; sin cuenta no se ve nada.
alter table public.urg_datos enable row level security;
drop policy if exists urg_propios on public.urg_datos;
create policy urg_propios on public.urg_datos for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.urg_datos from anon, authenticated;
grant select, insert, update on public.urg_datos to authenticated;
