/* Capa de datos de Casablanca Store.
   Misma interfaz para el sitio y el panel; por debajo hay dos almacenes:
   - Supabase, si config.js tiene url y llave (datos compartidos por todos los empleados).
   - Modo prueba, si no: localStorage del navegador, sembrado con el catálogo de data.js.
   Si Supabase falla al cargar el sitio, se muestra el catálogo de data.js: la página nunca queda vacía. */
const Datos = (() => {
  const remoto = !!(CB_SUPABASE.url && CB_SUPABASE.llave);
  // Una misma base de datos sirve a varios negocios: cada fila lleva su `negocio` y cada sitio solo ve lo suyo.
  const NEG = CB_SUPABASE.negocio || 'casablanca';
  const CLAVE = CB_SUPABASE.claveConfig || 'general';
  const K = { prod: 'cb-demo-productos', promo: 'cb-demo-promos', conf: 'cb-demo-config', hist: 'cb-demo-historial', quien: 'cb-demo-usuario' };

  const leerLS = (k, def) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; } };
  const escribirLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { throw new Error('No hay espacio en el navegador para guardar (¿fotos muy pesadas?).'); } };
  const copia = (x) => JSON.parse(JSON.stringify(x));
  const nuevoId = (base = 'x') => base.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) + '-' + Math.random().toString(36).slice(2, 7);

  /* ---------- Reglas comunes ---------- */
  const enOferta = (p) => p.precioOferta > 0 && p.precioOferta < p.precio;
  const precioFinal = (p) => (enOferta(p) ? p.precioOferta : p.precio);
  const descuento = (p) => (enOferta(p) ? Math.round((1 - p.precioOferta / p.precio) * 100) : 0);
  const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const estadoPromo = (pr) => {
    if (!pr.activa) return 'pausada';
    const h = hoy();
    if (pr.desde && h < pr.desde) return 'programada';
    if (pr.hasta && h > pr.hasta) return 'vencida';
    return 'activa';
  };
  const dinero = (n) => (n || n === 0 ? '$' + Math.round(n).toLocaleString('es-CO') : '');

  const SEMILLA_CONFIG = {
    whatsapp: Object.fromEntries(SEDES.map((s) => [s.id, s.whatsapp || ''])),
    mensaje: `Hola ${SITE.nombre}, quisiera hablar con un asesor.`
  };
  const semillaProductos = () => PRODUCTOS.map((p, i) => ({
    id: p.id, cat: p.cat, nombre: p.nombre, detalle: p.detalle || '', precio: p.precio || 0, precioOferta: p.precioOferta || 0,
    foto: p.foto || '', destacado: !!p.destacado, agotado: false, activo: true, orden: i
  }));
  const hasta = (dias) => { const d = new Date(); d.setDate(d.getDate() + dias); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const semillaPromos = () => [
    { id: 'p-bienvenida', titulo: 'Ofertas de la casa', texto: 'Precios especiales en aguardiente, whisky y cerveza. Consulta por WhatsApp.', etiqueta: 'Ofertas', estilo: 'rojo', imagen: '', enlace: 'ofertas', boton: 'Ver ofertas', desde: '', hasta: hasta(30), activa: true },
    { id: 'p-whisky', titulo: 'Elige tu whisky', texto: 'De Johnnie Walker a Buchanan\'s: la botella para cada ocasión.', etiqueta: 'Whisky', estilo: 'negro', imagen: '', enlace: 'catalogo.html?cat=whisky', boton: 'Ver whiskies', desde: '', hasta: '', activa: true }
  ];

  /* ---------- Modo prueba (localStorage) ---------- */
  const demo = {
    async productos() { let l = leerLS(K.prod); if (!l) { l = semillaProductos(); escribirLS(K.prod, l); } return l; },
    async guardarProductos(arr) {
      const l = await this.productos();
      arr.forEach((p) => { const i = l.findIndex((x) => x.id === p.id); if (i >= 0) l[i] = p; else l.push(p); });
      escribirLS(K.prod, l);
    },
    async borrarProducto(id) { escribirLS(K.prod, (await this.productos()).filter((p) => p.id !== id)); },
    async promos() { let l = leerLS(K.promo); if (!l) { l = semillaPromos(); escribirLS(K.promo, l); } return l; },
    async guardarPromo(pr) {
      const l = await this.promos(); const i = l.findIndex((x) => x.id === pr.id);
      if (i >= 0) l[i] = pr; else l.unshift(pr);
      escribirLS(K.promo, l);
    },
    async borrarPromo(id) { escribirLS(K.promo, (await this.promos()).filter((x) => x.id !== id)); },
    async config() { return { ...SEMILLA_CONFIG, ...leerLS(K.conf, {}), whatsapp: { ...SEMILLA_CONFIG.whatsapp, ...(leerLS(K.conf, {}).whatsapp || {}) } }; },
    async guardarConfig(c) { escribirLS(K.conf, c); },
    async registrar(r) { const l = leerLS(K.hist, []); l.unshift({ id: nuevoId('h'), creado: new Date().toISOString(), ...r }); escribirLS(K.hist, l.slice(0, 300)); },
    async historial(n) { return leerLS(K.hist, []).slice(0, n); },
    async subirFoto(archivo) { return reducirFoto(archivo); },
    async sembrar() { escribirLS(K.prod, semillaProductos()); escribirLS(K.promo, semillaPromos()); },
    sesion() { const q = leerLS(K.quien); return q ? { nombre: q, email: '', rol: 'admin', demo: true } : null; },
    async entrar({ nombre }) { escribirLS(K.quien, nombre.trim()); return this.sesion(); },
    async salir() { try { localStorage.removeItem(K.quien); } catch { /* nada */ } }
  };

  /* ---------- Supabase ---------- */
  let sbCliente = null;
  const cargarSupabase = () => new Promise((ok, mal) => {
    if (window.supabase) return ok();
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
    s.onload = ok; s.onerror = () => mal(new Error('No se pudo cargar Supabase'));
    document.head.appendChild(s);
  });
  const sb = async () => { if (!sbCliente) { await cargarSupabase(); sbCliente = window.supabase.createClient(CB_SUPABASE.url, CB_SUPABASE.llave); } return sbCliente; };
  const chequeo = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
  const deFila = (r) => ({ id: r.id, cat: r.cat, nombre: r.nombre, detalle: r.detalle || '', precio: r.precio || 0, precioOferta: r.precio_oferta || 0, foto: r.foto || '', destacado: !!r.destacado, agotado: !!r.agotado, activo: r.activo !== false, orden: r.orden || 0 });
  const aFila = (p) => ({ negocio: NEG, id: p.id, cat: p.cat, nombre: p.nombre, detalle: p.detalle || '', precio: p.precio || 0, precio_oferta: p.precioOferta || 0, foto: p.foto || '', destacado: !!p.destacado, agotado: !!p.agotado, activo: p.activo !== false, orden: p.orden || 0 });
  const promoDe = (r) => ({ id: r.id, titulo: r.titulo, texto: r.texto || '', etiqueta: r.etiqueta || '', estilo: r.estilo || 'negro', imagen: r.imagen || '', enlace: r.enlace || '', boton: r.boton || '', desde: r.desde || '', hasta: r.hasta || '', activa: r.activa !== false });
  const promoA = (p) => ({ negocio: NEG, id: p.id, titulo: p.titulo, texto: p.texto || '', etiqueta: p.etiqueta || '', estilo: p.estilo || 'negro', imagen: p.imagen || '', enlace: p.enlace || '', boton: p.boton || '', desde: p.desde || null, hasta: p.hasta || null, activa: !!p.activa });

  const nube = {
    async productos() { const c = await sb(); return chequeo(await c.from('productos').select('*').eq('negocio', NEG).order('orden')).map(deFila); },
    async guardarProductos(arr) { const c = await sb(); chequeo(await c.from('productos').upsert(arr.map(aFila))); },
    async borrarProducto(id) { const c = await sb(); chequeo(await c.from('productos').delete().eq('id', id)); },
    async promos() { const c = await sb(); return chequeo(await c.from('promociones').select('*').eq('negocio', NEG).order('creado', { ascending: false })).map(promoDe); },
    async guardarPromo(pr) { const c = await sb(); chequeo(await c.from('promociones').upsert(promoA(pr))); },
    async borrarPromo(id) { const c = await sb(); chequeo(await c.from('promociones').delete().eq('id', id)); },
    async config() {
      const c = await sb(); const f = chequeo(await c.from('config').select('valor').eq('clave', CLAVE).maybeSingle());
      const v = f?.valor || {};
      return { ...SEMILLA_CONFIG, ...v, whatsapp: { ...SEMILLA_CONFIG.whatsapp, ...(v.whatsapp || {}) } };
    },
    async guardarConfig(v) { const c = await sb(); chequeo(await c.from('config').upsert({ clave: CLAVE, valor: v })); },
    async registrar(r) { const c = await sb(); await c.from('historial').insert({ negocio: NEG, usuario: r.usuario, accion: r.accion, detalle: r.detalle }); },
    async historial(n) { const c = await sb(); return chequeo(await c.from('historial').select('*').eq('negocio', NEG).order('creado', { ascending: false }).limit(n)); },
    async subirFoto(archivo) {
      const c = await sb(); const blob = await reducirFoto(archivo, true);
      const ruta = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
      chequeo(await c.storage.from('productos').upload(ruta, blob, { contentType: 'image/jpeg', cacheControl: '31536000' }));
      return c.storage.from('productos').getPublicUrl(ruta).data.publicUrl;
    },
    async sembrar() { await this.guardarProductos(semillaProductos()); for (const p of semillaPromos()) await this.guardarPromo(p); },
    async sesion() {
      const c = await sb(); const { data: { session } } = await c.auth.getSession(); if (!session) return null;
      const { data: perfil } = await c.from('perfiles').select('*').eq('id', session.user.id).maybeSingle();
      if (!perfil || (perfil.negocio && perfil.negocio !== NEG)) return { sinPerfil: true, email: session.user.email };
      return { nombre: perfil.nombre || session.user.email, email: session.user.email, rol: perfil.rol };
    },
    async entrar({ email, clave }) {
      const c = await sb(); const { error } = await c.auth.signInWithPassword({ email, password: clave });
      if (error) throw new Error('Correo o contraseña incorrectos.');
      return this.sesion();
    },
    async salir() { const c = await sb(); await c.auth.signOut(); }
  };

  const almacen = remoto ? nube : demo;

  /* Reduce una foto a 700 px de lado mayor, fondo blanco, JPEG. Devuelve data URL (prueba) o Blob (nube). */
  function reducirFoto(archivo, comoBlob = false) {
    return new Promise((ok, mal) => {
      if (!archivo || !archivo.type.startsWith('image/')) return mal(new Error('Elige un archivo de imagen.'));
      const img = new Image(); const url = URL.createObjectURL(archivo);
      img.onload = () => {
        const e = Math.min(1, 700 / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * e); c.height = Math.round(img.height * e);
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        if (comoBlob) c.toBlob((b) => (b ? ok(b) : mal(new Error('No se pudo procesar la foto.'))), 'image/jpeg', 0.85);
        else ok(c.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => { URL.revokeObjectURL(url); mal(new Error('No se pudo leer la imagen.')); };
      img.src = url;
    });
  }

  /* ---------- Para el sitio público ---------- */
  async function cargar() {
    try {
      const [productos, promos, config] = await Promise.all([almacen.productos(), almacen.promos(), almacen.config()]);
      return {
        productos: productos.filter((p) => p.activo).sort((a, b) => a.orden - b.orden),
        promos: promos.filter((p) => estadoPromo(p) === 'activa'),
        config, origen: remoto ? 'supabase' : 'prueba'
      };
    } catch (e) {
      console.warn('Se muestra el catálogo base:', e.message);
      return { productos: semillaProductos(), promos: semillaPromos().filter((p) => estadoPromo(p) === 'activa'), config: SEMILLA_CONFIG, origen: 'base' };
    }
  }

  return { remoto, almacen, cargar, enOferta, precioFinal, descuento, estadoPromo, dinero, nuevoId, copia, hoy, semillaProductos };
})();
