-- Varios negocios en UNA sola base de datos de Supabase.
-- Correr UNA vez en: Dashboard -> SQL Editor -> New query -> pegar -> RUN. Es seguro repetirlo.
-- Cada fila queda marcada con su negocio ('casablanca', 'lacolombiana', ...) y cada sitio solo lee y edita lo suyo.
-- Lo que ya existía queda como 'casablanca'.

alter table public.productos   add column if not exists negocio text not null default 'casablanca';
alter table public.promociones add column if not exists negocio text not null default 'casablanca';
alter table public.historial   add column if not exists negocio text not null default 'casablanca';

create index if not exists productos_negocio_idx   on public.productos (negocio, orden);
create index if not exists promociones_negocio_idx on public.promociones (negocio, creado desc);
create index if not exists historial_negocio_idx   on public.historial (negocio, creado desc);

-- Ajustes: una fila por negocio. Casablanca usa la clave 'general' (la de siempre); los demás, 'general-<negocio>'.
-- Los empleados y administradores (tabla perfiles) son los mismos para todos los negocios.
