// Conexión con Supabase (opcional).
// Mientras `url` esté vacío, el sitio y el panel funcionan en MODO PRUEBA:
// los cambios se guardan solo en el navegador de quien los hace.
// Para que todos los empleados compartan los mismos datos, crea el proyecto de Supabase,
// corre supabase-casablanca.sql y pega aquí la URL y la llave pública (publishable/anon).
// Esa llave es pública por diseño: la seguridad la dan las políticas del SQL.
const CB_SUPABASE = {
  url: 'https://dyuoneygmatbpmylvmab.supabase.co',
  llave: 'sb_publishable_w0nLwdwocGLbaZ_X482xQA_J52NJbmv',
  // Esta base de datos la comparten varios negocios del mismo dueño: cada uno ve y edita solo lo suyo.
  negocio: 'casablanca',
  claveConfig: 'general'
};
