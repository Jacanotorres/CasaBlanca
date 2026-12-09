-- Casablanca Store · panel de empleados
-- Correr UNA sola vez en Supabase: Dashboard -> SQL Editor -> New query -> pegar -> RUN.
-- Es un proyecto de Supabase NUEVO, solo de este cliente (no reutilizar el de otro negocio).

-- 1) Perfiles: quién puede entrar al panel y con qué rol (admin o empleado)
create table public.perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null,
  rol text not null default 'empleado' check (rol in ('admin', 'empleado'))
);

-- Funciones de ayuda para las políticas (security definer: leen perfiles sin recursión)
create or replace function public.es_empleado() returns boolean
  language sql stable security definer set search_path = public as
  $$ select exists (select 1 from public.perfiles where id = auth.uid()) $$;
create or replace function public.es_admin() returns boolean
  language sql stable security definer set search_path = public as
  $$ select exists (select 1 from public.perfiles where id = auth.uid() and rol = 'admin') $$;

-- 2) Catálogo
create table public.productos (
  id text primary key,
  cat text not null,
  nombre text not null,
  detalle text not null default '',
  precio integer not null default 0 check (precio >= 0),
  precio_oferta integer not null default 0 check (precio_oferta >= 0),
  foto text not null default '',
  destacado boolean not null default false,
  agotado boolean not null default false,
  activo boolean not null default true,
  orden integer not null default 0
);

-- 3) Promociones del carrusel de la portada
create table public.promociones (
  id text primary key,
  creado timestamptz not null default now(),
  titulo text not null,
  texto text not null default '',
  etiqueta text not null default '',
  estilo text not null default 'negro' check (estilo in ('negro', 'rojo', 'blanco')),
  imagen text not null default '',
  enlace text not null default '',
  boton text not null default '',
  desde date,
  hasta date,
  activa boolean not null default true
);

-- 4) Ajustes (WhatsApp de cada sede, mensaje por defecto): una sola fila, clave 'general'
create table public.config (
  clave text primary key,
  valor jsonb not null default '{}'
);
insert into public.config (clave, valor) values ('general', jsonb_build_object(
  'whatsapp', jsonb_build_object('centro', '573182494414', 'el-jorge', '573155680185'),
  'mensaje', 'Hola Casablanca Store, quisiera hablar con un asesor.'
));

-- 5) Historial de cambios
create table public.historial (
  id bigint generated always as identity primary key,
  creado timestamptz not null default now(),
  usuario text not null,
  accion text not null,
  detalle text not null
);

-- 6) Permisos de tabla. Los proyectos nuevos de Supabase ya NO los dan solos: sin esto la API
--    responde "permission denied" aunque las políticas estén bien. (Las políticas de abajo siguen
--    mandando: el público solo lee lo visible; escribir exige estar en `perfiles`.)
grant usage on schema public to anon, authenticated;
grant select on public.productos, public.promociones, public.config to anon;
grant select, insert, update, delete on public.productos, public.promociones, public.config, public.historial, public.perfiles to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.es_empleado(), public.es_admin() to anon, authenticated;

-- 7) Seguridad (RLS): el público solo LEE lo visible; cambiar datos exige estar en `perfiles`.
alter table public.perfiles enable row level security;
alter table public.productos enable row level security;
alter table public.promociones enable row level security;
alter table public.config enable row level security;
alter table public.historial enable row level security;

create policy "ver mi perfil" on public.perfiles for select to authenticated using (id = auth.uid() or public.es_admin());
create policy "admin gestiona perfiles" on public.perfiles for all to authenticated using (public.es_admin()) with check (public.es_admin());

create policy "publico ve productos visibles" on public.productos for select to anon, authenticated using (activo or public.es_empleado());
create policy "empleados crean productos" on public.productos for insert to authenticated with check (public.es_empleado());
create policy "empleados editan productos" on public.productos for update to authenticated using (public.es_empleado()) with check (public.es_empleado());
create policy "admin elimina productos" on public.productos for delete to authenticated using (public.es_admin());

create policy "publico ve promociones activas" on public.promociones for select to anon, authenticated using (activa or public.es_empleado());
create policy "empleados crean promociones" on public.promociones for insert to authenticated with check (public.es_empleado());
create policy "empleados editan promociones" on public.promociones for update to authenticated using (public.es_empleado()) with check (public.es_empleado());
create policy "empleados eliminan promociones" on public.promociones for delete to authenticated using (public.es_empleado());

create policy "publico lee ajustes" on public.config for select to anon, authenticated using (true);
create policy "admin crea ajustes" on public.config for insert to authenticated with check (public.es_admin());
create policy "admin cambia ajustes" on public.config for update to authenticated using (public.es_admin()) with check (public.es_admin());

create policy "empleados ven historial" on public.historial for select to authenticated using (public.es_empleado());
create policy "empleados anotan historial" on public.historial for insert to authenticated with check (public.es_empleado());

-- 8) Fotos: bucket público de lectura; solo empleados suben, cambian o borran
insert into storage.buckets (id, name, public) values ('productos', 'productos', true) on conflict (id) do nothing;
create policy "fotos publicas" on storage.objects for select to anon, authenticated using (bucket_id = 'productos');
create policy "empleados suben fotos" on storage.objects for insert to authenticated with check (bucket_id = 'productos' and public.es_empleado());
create policy "empleados cambian fotos" on storage.objects for update to authenticated using (bucket_id = 'productos' and public.es_empleado());
create policy "empleados borran fotos" on storage.objects for delete to authenticated using (bucket_id = 'productos' and public.es_empleado());

-- 9) PRIMER ADMINISTRADOR (después de correr todo lo anterior):
--    a) Supabase -> Authentication -> Users -> Add user (correo + contraseña, marcar "Auto confirm").
--    b) Copiar el UID de ese usuario y correr:
--       insert into public.perfiles (id, nombre, rol) values ('PEGAR-UID-AQUI', 'Nombre', 'admin');
--    Para cada empleado: crear su usuario igual y usar rol 'empleado'.
--    Recomendado: Authentication -> Providers -> Email: desactivar "Allow new users to sign up".
