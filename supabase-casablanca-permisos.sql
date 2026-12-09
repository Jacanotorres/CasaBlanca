-- Casablanca Store · SOLO los permisos de tabla
-- Úsalo si ya corriste supabase-casablanca.sql antes de que incluyera la sección de permisos
-- y la API responde "permission denied for table ...". Se puede correr varias veces sin problema.
grant usage on schema public to anon, authenticated;
grant select on public.productos, public.promociones, public.config to anon;
grant select, insert, update, delete on public.productos, public.promociones, public.config, public.historial, public.perfiles to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.es_empleado(), public.es_admin() to anon, authenticated;
