/* Panel de empleados de Casablanca Store: precios, ofertas, promociones, historial y ajustes. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sinTildes = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const { dinero, enOferta, descuento, estadoPromo, nuevoId } = Datos;
  const A = Datos.almacen;
  const solo = (t) => parseInt(String(t).replace(/\D/g, ''), 10) || 0;
  const nombreCat = (id) => CATEGORIAS.find((c) => c.id === id)?.nombre || id;
  const urlSegura = (u) => (/^(https:\/\/|data:image\/|assets\/)/.test(u || '') ? u : '');
  const raiz = $('#app');

  let ses = null; let productos = []; let promos = []; let config = null; let vista = 'productos';
  let filtro = { q: '', cat: '', estado: '' }; let seleccion = new Set();

  /* ---------- Avisos ---------- */
  let ultimoDeshacer = null;
  const aviso = (texto, tipo = 'ok', deshacer = null) => {
    const el = document.createElement('div');
    el.className = `toast ${tipo}`;
    el.innerHTML = `<span>${esc(texto)}</span>${deshacer ? '<button type="button">Deshacer</button>' : ''}`;
    if (deshacer) el.querySelector('button').addEventListener('click', async () => { el.remove(); await deshacer(); });
    if (!deshacer) $$('.toast:not(.con-deshacer)').forEach((x) => x.remove());
    if (deshacer) el.classList.add('con-deshacer');
    $('#toasts').appendChild(el);
    setTimeout(() => el.remove(), deshacer ? 9000 : 3200);
  };
  const intentar = async (fn, mensajeError = 'No se pudo guardar') => {
    try { return await fn(); } catch (e) { aviso(`${mensajeError}: ${e.message}`, 'error'); return undefined; }
  };
  const registrar = (accion, detalle) => A.registrar({ usuario: ses.nombre, accion, detalle }).catch(() => {});
  const puedeBorrar = () => ses?.rol === 'admin';

  /* ---------- Guardado de productos (con historial y deshacer) ---------- */
  const guardarProductos = async (lista, accion, detalle, { deshacer = false } = {}) => {
    const antes = lista.map((p) => Datos.copia(productos.find((x) => x.id === p.id) || p));
    const ok = await intentar(async () => { await A.guardarProductos(lista); return true; });
    if (!ok) return false;
    lista.forEach((p) => { const i = productos.findIndex((x) => x.id === p.id); if (i >= 0) productos[i] = p; else productos.push(p); });
    registrar(accion, detalle);
    if (deshacer) aviso(detalle, 'ok', async () => {
      await intentar(async () => { await A.guardarProductos(antes); });
      antes.forEach((p) => { const i = productos.findIndex((x) => x.id === p.id); if (i >= 0) productos[i] = p; });
      registrar('deshacer', `Se deshizo: ${detalle}`);
      pintarVista(); aviso('Cambio deshecho');
    });
    return true;
  };

  /* ---------- Entrada ---------- */
  const pantallaEntrada = (error = '', info = '') => {
    raiz.innerHTML = `
      <main class="entrada">
        <img src="assets/img/logo.png" alt="Casablanca Store" class="entrada-logo">
        <form class="entrada-caja" id="form-entrada">
          <h1>Panel de empleados</h1>
          ${Datos.remoto
            ? `<label>Correo<input type="email" name="email" required autocomplete="username"></label>
               <label>Contraseña<input type="password" name="clave" required autocomplete="current-password"></label>`
            : `<p class="modo-prueba"><strong>Modo prueba.</strong> Los cambios se guardan solo en este navegador. Para que todos los empleados vean lo mismo hay que conectar Supabase (ver LEEME-PANEL.md).</p>
               <label>¿Quién eres?<input type="text" name="nombre" required placeholder="Tu nombre" autocomplete="name"></label>`}
          ${error ? `<p class="error" role="alert">${esc(error)}</p>` : ''}${info ? `<p class="info">${esc(info)}</p>` : ''}
          <button class="boton lleno" type="submit">Entrar</button>
          <a class="volver" href="index.html">← Volver al sitio</a>
        </form>
      </main>`;
    $('#form-entrada').addEventListener('submit', async (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(e.target));
      const boton = $('button', e.target); boton.disabled = true; boton.textContent = 'Entrando…';
      try {
        const s = await A.entrar(d);
        if (!s || s.sinPerfil) return pantallaEntrada('', '');
        ses = s; await cargarTodo();
      } catch (err) { pantallaEntrada(err.message); }
    });
  };

  const cargarTodo = async () => {
    raiz.innerHTML = '<p class="cargando">Cargando datos…</p>';
    try {
      [productos, promos, config] = await Promise.all([A.productos(), A.promos(), A.config()]);
      productos.sort((a, b) => a.orden - b.orden);
    } catch (e) { raiz.innerHTML = `<p class="cargando">No se pudieron cargar los datos: ${esc(e.message)}</p>`; return; }
    armarMarco();
  };

  /* ---------- Marco y pestañas ---------- */
  const armarMarco = () => {
    raiz.innerHTML = `
      <header class="p-barra">
        <img src="assets/img/logo.png" alt="Casablanca Store" class="p-logo">
        <span class="p-etiqueta">Panel</span>
        <nav class="p-tabs" id="tabs" role="tablist">
          ${[['productos', 'Productos'], ['promos', 'Promociones'], ['historial', 'Historial'], ['ajustes', 'Ajustes']].map(([id, t]) => `<button type="button" role="tab" data-vista="${id}" aria-selected="${id === vista}">${t}</button>`).join('')}
        </nav>
        <div class="p-usuario"><span>${esc(ses.nombre)}</span><a href="index.html" target="_blank" rel="noopener">Ver sitio</a><button type="button" id="salir">Salir</button></div>
      </header>
      ${Datos.remoto ? '' : '<p class="banda-prueba">Modo prueba: los cambios solo se ven en este navegador.</p>'}
      <main class="p-contenido" id="contenido"></main>
      <dialog class="p-dialogo" id="dialogo"></dialog>`;
    $('#tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; vista = b.dataset.vista; $$('#tabs button').forEach((x) => x.setAttribute('aria-selected', x === b)); pintarVista(); });
    $('#salir').addEventListener('click', async () => { await A.salir(); ses = null; pantallaEntrada(); });
    $('#dialogo').addEventListener('click', (e) => { if (e.target.id === 'dialogo') e.target.close(); });
    pintarVista();
  };
  const pintarVista = () => ({ productos: vistaProductos, promos: vistaPromos, historial: vistaHistorial, ajustes: vistaAjustes })[vista]();

  /* ====================== PRODUCTOS ====================== */
  const miniatura = (p) => { const f = urlSegura(p.foto); return f ? `<img src="${esc(f)}" alt="">` : ART.botella(p.cat); };
  const visibles = () => {
    const q = sinTildes(filtro.q.trim());
    return productos.filter((p) =>
      (!q || sinTildes(`${p.nombre} ${p.detalle}`).includes(q)) && (!filtro.cat || p.cat === filtro.cat) &&
      (!filtro.estado || (filtro.estado === 'oferta' && enOferta(p)) || (filtro.estado === 'agotado' && p.agotado) || (filtro.estado === 'destacado' && p.destacado) || (filtro.estado === 'oculto' && !p.activo)));
  };
  const estadisticas = () => `
    <div class="stat"><strong>${productos.length}</strong><span>Productos</span></div>
    <div class="stat rojo"><strong>${productos.filter(enOferta).length}</strong><span>En oferta</span></div>
    <div class="stat"><strong>${productos.filter((p) => p.agotado).length}</strong><span>Agotados</span></div>
    <div class="stat"><strong>${productos.filter((p) => p.destacado).length}</strong><span>Destacados</span></div>`;
  const filaProducto = (p) => `
    <tr data-id="${esc(p.id)}" class="${p.agotado ? 'es-agotado' : ''}${p.activo ? '' : ' es-oculto'}">
      <td class="c-sel"><input type="checkbox" data-sel aria-label="Seleccionar ${esc(p.nombre)}" ${seleccion.has(p.id) ? 'checked' : ''}></td>
      <td class="c-foto"><div class="mini">${miniatura(p)}</div></td>
      <td class="c-nombre"><strong>${esc(p.nombre)}</strong><small>${esc(nombreCat(p.cat))} · ${esc(p.detalle)}</small></td>
      <td class="c-precio"><label><span class="solo-movil">Precio</span><span class="moneda"><i>$</i><input type="text" inputmode="numeric" data-campo="precio" value="${p.precio ? p.precio.toLocaleString('es-CO') : ''}" aria-label="Precio de ${esc(p.nombre)}"></span></label></td>
      <td class="c-oferta"><label><span class="solo-movil">Oferta</span><span class="moneda oferta"><i>$</i><input type="text" inputmode="numeric" data-campo="precioOferta" value="${p.precioOferta ? p.precioOferta.toLocaleString('es-CO') : ''}" placeholder="—" aria-label="Precio de oferta de ${esc(p.nombre)}"></span></label><em class="pct">${enOferta(p) ? `-${descuento(p)}%` : ''}</em></td>
      <td class="c-tog"><button type="button" class="tog ${p.agotado ? '' : 'on'}" data-tog="agotado" aria-pressed="${!p.agotado}" title="Disponible">${p.agotado ? 'Agotado' : 'Disponible'}</button></td>
      <td class="c-tog"><button type="button" class="estrella ${p.destacado ? 'on' : ''}" data-tog="destacado" aria-pressed="${p.destacado}" title="Destacar en la portada" aria-label="Destacar">★</button></td>
      <td class="c-acc"><button type="button" class="p-boton chico" data-editar>Editar</button></td>
    </tr>`;

  function vistaProductos() {
    const lista = visibles();
    $('#contenido').innerHTML = `
      <section class="stats" id="stats">${estadisticas()}</section>
      <div class="barra-herramientas">
        <input type="search" id="f-q" placeholder="Buscar producto…" value="${esc(filtro.q)}" aria-label="Buscar producto">
        <select id="f-cat" aria-label="Categoría"><option value="">Todas las categorías</option>${CATEGORIAS.map((c) => `<option value="${c.id}" ${filtro.cat === c.id ? 'selected' : ''}>${c.nombre}</option>`).join('')}</select>
        <select id="f-estado" aria-label="Estado">${[['', 'Todos'], ['oferta', 'En oferta'], ['agotado', 'Agotados'], ['destacado', 'Destacados'], ['oculto', 'Ocultos']].map(([v, t]) => `<option value="${v}" ${filtro.estado === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
        <button type="button" class="p-boton rojo" id="nuevo">+ Nuevo producto</button>
      </div>
      <p class="ayuda">Escribe el precio y presiona Enter o sal del campo: se guarda solo y queda en el historial. Marca varios productos para cambiarlos juntos.</p>
      <div class="tabla-caja">
        <table class="tabla" id="tabla">
          <thead><tr><th class="c-sel"><input type="checkbox" id="sel-todo" aria-label="Seleccionar todos"></th><th></th><th>Producto</th><th>Precio</th><th>Oferta</th><th>Estado</th><th>Portada</th><th></th></tr></thead>
          <tbody>${lista.map(filaProducto).join('') || '<tr><td colspan="8" class="vacio">No hay productos con ese filtro.</td></tr>'}</tbody>
        </table>
      </div>
      <div class="bulk" id="bulk" hidden></div>`;
    pintarBulk();
    const q = $('#f-q'); q.addEventListener('input', () => { filtro.q = q.value; refrescarTabla(); });
    $('#f-cat').addEventListener('change', (e) => { filtro.cat = e.target.value; refrescarTabla(); });
    $('#f-estado').addEventListener('change', (e) => { filtro.estado = e.target.value; refrescarTabla(); });
    $('#nuevo').addEventListener('click', () => editorProducto(null));
    $('#sel-todo').addEventListener('change', (e) => { visibles().forEach((p) => (e.target.checked ? seleccion.add(p.id) : seleccion.delete(p.id))); $$('#tabla [data-sel]').forEach((c) => (c.checked = e.target.checked)); pintarBulk(); });
    const tabla = $('#tabla');
    tabla.addEventListener('click', (e) => {
      const tr = e.target.closest('tr[data-id]'); if (!tr) return;
      const p = productos.find((x) => x.id === tr.dataset.id);
      if (e.target.closest('[data-editar]')) return editorProducto(p);
      const t = e.target.closest('[data-tog]');
      if (t) alternar(p, t.dataset.tog, tr);
    });
    tabla.addEventListener('change', (e) => {
      const tr = e.target.closest('tr[data-id]'); if (!tr) return;
      if (e.target.matches('[data-sel]')) { e.target.checked ? seleccion.add(tr.dataset.id) : seleccion.delete(tr.dataset.id); return pintarBulk(); }
      if (e.target.matches('[data-campo]')) editarPrecio(productos.find((x) => x.id === tr.dataset.id), e.target, tr);
    });
    tabla.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[data-campo]')) e.target.blur(); if (e.key === 'Escape' && e.target.matches('[data-campo]')) { const p = productos.find((x) => x.id === e.target.closest('tr').dataset.id); e.target.value = p[e.target.dataset.campo] ? p[e.target.dataset.campo].toLocaleString('es-CO') : ''; e.target.blur(); } });
    tabla.addEventListener('focusin', (e) => { if (e.target.matches('[data-campo]')) e.target.select(); });
  }
  const refrescarTabla = () => {
    $('#tabla tbody').innerHTML = visibles().map(filaProducto).join('') || '<tr><td colspan="8" class="vacio">No hay productos con ese filtro.</td></tr>';
    $('#sel-todo').checked = false;
  };
  const refrescarStats = () => { const s = $('#stats'); if (s) s.innerHTML = estadisticas(); };
  const destello = (tr, tipo = 'ok') => { tr.classList.remove('flash-ok', 'flash-mal'); void tr.offsetWidth; tr.classList.add(tipo === 'ok' ? 'flash-ok' : 'flash-mal'); };

  async function editarPrecio(p, input, tr) {
    const campo = input.dataset.campo; const nuevo = solo(input.value); const antes = p[campo] || 0;
    const volver = () => { input.value = antes ? antes.toLocaleString('es-CO') : ''; };
    if (nuevo === antes) return volver();
    if (campo === 'precio' && nuevo <= 0) { aviso('El precio debe ser mayor a cero', 'error'); destello(tr, 'mal'); return volver(); }
    if (campo === 'precioOferta' && nuevo > 0 && nuevo >= p.precio) { aviso('La oferta debe ser menor al precio normal', 'error'); destello(tr, 'mal'); return volver(); }
    if (campo === 'precio' && p.precioOferta >= nuevo) { aviso('El precio normal no puede quedar por debajo de la oferta: cámbiala primero', 'error'); destello(tr, 'mal'); return volver(); }
    const copiaP = { ...p, [campo]: nuevo };
    const ok = await guardarProductos([copiaP], campo === 'precio' ? 'precio' : 'oferta',
      campo === 'precio' ? `Precio de ${p.nombre}: ${dinero(antes)} → ${dinero(nuevo)}` : (nuevo ? `Oferta en ${p.nombre}: ${dinero(nuevo)} (antes ${dinero(p.precio)})` : `Se quitó la oferta de ${p.nombre}`));
    if (!ok) return volver();
    input.value = nuevo ? nuevo.toLocaleString('es-CO') : '';
    $('.pct', tr).textContent = enOferta(copiaP) ? `-${descuento(copiaP)}%` : '';
    destello(tr); refrescarStats(); aviso(`${p.nombre}: guardado`);
  }
  async function alternar(p, campo, tr) {
    const nuevo = { ...p, [campo]: !p[campo] };
    const texto = campo === 'agotado' ? `${p.nombre}: ${nuevo.agotado ? 'marcado agotado' : 'disponible otra vez'}` : `${p.nombre}: ${nuevo.destacado ? 'destacado en la portada' : 'quitado de la portada'}`;
    if (!(await guardarProductos([nuevo], campo, texto))) return;
    tr.outerHTML = filaProducto(nuevo); refrescarStats(); aviso(texto);
  }

  /* ---- Acciones por lote ---- */
  const pintarBulk = () => {
    const b = $('#bulk'); if (!b) return;
    const n = seleccion.size; b.hidden = n === 0; if (!n) return;
    b.innerHTML = `
      <strong>${n} seleccionado${n === 1 ? '' : 's'}</strong>
      <div class="bulk-grupo"><label>Cambiar precio
        <span class="moneda"><input type="number" id="b-pct" value="5" min="1" max="90" step="1" aria-label="Porcentaje"><i>%</i></span></label>
        <button type="button" class="p-boton" data-lote="subir">Subir</button><button type="button" class="p-boton" data-lote="bajar">Bajar</button></div>
      <div class="bulk-grupo"><label>Oferta
        <span class="moneda"><input type="number" id="b-of" value="10" min="1" max="90" step="1" aria-label="Descuento"><i>%</i></span></label>
        <button type="button" class="p-boton rojo" data-lote="oferta">Aplicar</button><button type="button" class="p-boton" data-lote="sinoferta">Quitar</button></div>
      <div class="bulk-grupo"><button type="button" class="p-boton" data-lote="agotar">Agotado</button><button type="button" class="p-boton" data-lote="disponible">Disponible</button><button type="button" class="p-boton" data-lote="destacar">Destacar</button></div>
      <button type="button" class="p-boton fantasma" data-lote="limpiar">Cancelar</button>`;
    b.onclick = async (e) => {
      const boton = e.target.closest('[data-lote]'); if (!boton) return;
      const acc = boton.dataset.lote;
      if (acc === 'limpiar') { seleccion.clear(); $$('#tabla [data-sel], #sel-todo').forEach((c) => (c.checked = false)); return pintarBulk(); }
      const sel = productos.filter((p) => seleccion.has(p.id)); const pct = Math.min(90, Math.max(1, +$('#b-pct').value || 0)); const of = Math.min(90, Math.max(1, +$('#b-of').value || 0));
      const redondeo = (v) => Math.round(v / 100) * 100;
      let nuevos; let texto;
      if (acc === 'subir' || acc === 'bajar') {
        const f = acc === 'subir' ? 1 + pct / 100 : 1 - pct / 100;
        nuevos = sel.map((p) => { const precio = redondeo(p.precio * f) || p.precio; return { ...p, precio, precioOferta: p.precioOferta >= precio ? 0 : p.precioOferta }; });
        texto = `Precios ${acc === 'subir' ? 'subidos' : 'bajados'} ${pct}% en ${sel.length} producto${sel.length === 1 ? '' : 's'}`;
      } else if (acc === 'oferta') { nuevos = sel.map((p) => ({ ...p, precioOferta: redondeo(p.precio * (1 - of / 100)) })); texto = `Oferta de ${of}% en ${sel.length} producto${sel.length === 1 ? '' : 's'}`; }
      else if (acc === 'sinoferta') { nuevos = sel.map((p) => ({ ...p, precioOferta: 0 })); texto = `Ofertas quitadas en ${sel.length} producto${sel.length === 1 ? '' : 's'}`; }
      else if (acc === 'agotar' || acc === 'disponible') { nuevos = sel.map((p) => ({ ...p, agotado: acc === 'agotar' })); texto = `${sel.length} producto${sel.length === 1 ? '' : 's'} ${acc === 'agotar' ? 'marcados agotados' : 'disponibles'}`; }
      else if (acc === 'destacar') { nuevos = sel.map((p) => ({ ...p, destacado: true })); texto = `${sel.length} producto${sel.length === 1 ? '' : 's'} destacados`; }
      if (await guardarProductos(nuevos, 'lote', texto, { deshacer: true })) { seleccion.clear(); vistaProductos(); }
    };
  };

  /* ---- Editor de producto ---- */
  function editorProducto(p) {
    const nuevo = !p;
    const d = p ? { ...p } : { id: '', cat: filtro.cat || CATEGORIAS[0].id, nombre: '', detalle: '', precio: 0, precioOferta: 0, foto: '', destacado: false, agotado: false, activo: true, orden: productos.length };
    const dlg = $('#dialogo');
    dlg.innerHTML = `
      <form class="editor" id="form-prod">
        <div class="editor-cols">
          <div class="editor-campos">
            <h2>${nuevo ? 'Nuevo producto' : 'Editar producto'}</h2>
            <label>Nombre<input name="nombre" required maxlength="80" value="${esc(d.nombre)}"></label>
            <div class="dos-col">
              <label>Presentación<input name="detalle" maxlength="60" placeholder="750 ml" value="${esc(d.detalle)}"></label>
              <label>Categoría<select name="cat">${CATEGORIAS.map((c) => `<option value="${c.id}" ${d.cat === c.id ? 'selected' : ''}>${c.nombre}</option>`).join('')}</select></label>
            </div>
            <div class="dos-col">
              <label>Precio normal<span class="moneda"><i>$</i><input name="precio" inputmode="numeric" required value="${d.precio ? d.precio.toLocaleString('es-CO') : ''}"></span></label>
              <label>Precio de oferta<span class="moneda oferta"><i>$</i><input name="precioOferta" inputmode="numeric" placeholder="sin oferta" value="${d.precioOferta ? d.precioOferta.toLocaleString('es-CO') : ''}"></span></label>
            </div>
            <label>Foto
              <input type="file" name="archivo" accept="image/*"><small>Mejor con fondo blanco. Se reduce sola para que cargue rápido.</small></label>
            <div class="checks">
              <label class="check"><input type="checkbox" name="destacado" ${d.destacado ? 'checked' : ''}> Destacado en la portada</label>
              <label class="check"><input type="checkbox" name="agotado" ${d.agotado ? 'checked' : ''}> Agotado</label>
              <label class="check"><input type="checkbox" name="activo" ${d.activo ? 'checked' : ''}> Visible en el sitio</label>
            </div>
            <p class="error" id="err" role="alert" hidden></p>
          </div>
          <aside class="editor-vista"><p class="etiqueta">Así se verá</p><div id="vista-prod"></div></aside>
        </div>
        <div class="editor-pie">
          ${!nuevo && puedeBorrar() ? '<button type="button" class="p-boton peligro" id="borrar">Eliminar</button>' : '<span></span>'}
          <span><button type="button" class="p-boton fantasma" id="cancelar">Cancelar</button> <button type="submit" class="p-boton rojo">Guardar</button></span>
        </div>
      </form>`;
    const form = $('#form-prod');
    const leerForm = () => {
      const f = new FormData(form);
      return { ...d, nombre: (f.get('nombre') || '').trim(), detalle: (f.get('detalle') || '').trim(), cat: f.get('cat'), precio: solo(f.get('precio')), precioOferta: solo(f.get('precioOferta')),
        destacado: form.destacado.checked, agotado: form.agotado.checked, activo: form.activo.checked };
    };
    const vista = () => {
      const x = leerForm(); const o = enOferta(x);
      $('#vista-prod').innerHTML = `<article class="producto${x.agotado ? ' agotado' : ''}"><div class="vitrina">${o && !x.agotado ? `<span class="sello">-${descuento(x)}%</span>` : ''}${x.agotado ? '<span class="sello agotado-sello">Agotado</span>' : ''}${miniatura(x)}</div>
        <p class="etiqueta">${esc(nombreCat(x.cat))}</p><h3>${esc(x.nombre || 'Nombre del producto')}</h3><p class="detalle">${esc(x.detalle)}</p>
        ${x.precio ? `<p class="precio">${o ? `<s>${dinero(x.precio)}</s> <strong class="rojo">${dinero(x.precioOferta)}</strong>` : `<strong>${dinero(x.precio)}</strong>`}</p>` : ''}</article>`;
    };
    form.addEventListener('input', (e) => {
      if (e.target.name === 'precio' || e.target.name === 'precioOferta') { const v = solo(e.target.value); e.target.value = v ? v.toLocaleString('es-CO') : ''; }
      if (e.target.name === 'cat' || e.target.name === 'nombre' || e.target.name !== 'archivo') vista();
    });
    form.archivo.addEventListener('change', async () => {
      const f = form.archivo.files[0]; if (!f) return;
      try { aviso('Procesando foto…'); d.foto = await A.subirFoto(f); vista(); aviso('Foto lista'); } catch (e) { aviso(e.message, 'error'); }
    });
    $('#cancelar').addEventListener('click', () => dlg.close());
    $('#borrar')?.addEventListener('click', async () => {
      if (!confirm(`¿Eliminar "${d.nombre}" del catálogo? Esto no se puede deshacer. (Si solo quieres ocultarlo, desmarca "Visible en el sitio".)`)) return;
      if (await intentar(async () => { await A.borrarProducto(d.id); return true; })) { productos = productos.filter((x) => x.id !== d.id); registrar('eliminar', `Se eliminó ${d.nombre}`); dlg.close(); vistaProductos(); aviso('Producto eliminado'); }
    });
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); const x = leerForm(); const err = $('#err');
      const problema = !x.nombre ? 'Falta el nombre.' : x.precio <= 0 ? 'Escribe el precio normal.' : x.precioOferta && x.precioOferta >= x.precio ? 'La oferta debe ser menor al precio normal.' : '';
      if (problema) { err.textContent = problema; err.hidden = false; return; }
      if (nuevo) x.id = nuevoId(x.nombre);
      const texto = nuevo ? `Producto nuevo: ${x.nombre} (${dinero(x.precio)})` : `Se editó ${x.nombre}`;
      if (await guardarProductos([x], nuevo ? 'nuevo' : 'editar', texto)) { dlg.close(); vistaProductos(); aviso(texto); }
    });
    vista(); dlg.showModal();
  }

  /* ====================== PROMOCIONES ====================== */
  const ESTADOS = { activa: 'Activa', programada: 'Programada', vencida: 'Vencida', pausada: 'Pausada' };
  const diapo = (pr) => {
    const img = urlSegura(pr.imagen);
    return `<article class="diapositiva activa estilo-${esc(pr.estilo)} vista-chica">${img ? `<img class="diapo-foto" src="${esc(img)}" alt="">` : ''}
      <div class="diapo-texto">${pr.etiqueta ? `<span class="etiqueta-promo">${esc(pr.etiqueta)}</span>` : ''}<h2>${esc(pr.titulo || 'Título de la promoción')}</h2>${pr.texto ? `<p>${esc(pr.texto)}</p>` : ''}<span class="boton">${esc(pr.boton || 'Ver más')}</span></div></article>`;
  };
  const fechaCorta = (f) => (f ? new Date(f + 'T00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }) : '');
  function vistaPromos() {
    $('#contenido').innerHTML = `
      <div class="barra-herramientas"><h2 class="p-titulo">Promociones del sitio</h2><button type="button" class="p-boton rojo" id="nueva-promo">+ Nueva promoción</button></div>
      <p class="ayuda">Las promociones activas aparecen en el carrusel de la portada. Puedes programar fechas: empiezan y terminan solas. Para poner precios de oferta a los productos usa la pestaña Productos.</p>
      <div class="promos-lista">
        ${promos.map((pr) => { const est = estadoPromo(pr); return `
          <div class="promo-item" data-id="${esc(pr.id)}">
            ${diapo(pr)}
            <div class="promo-pie">
              <span class="estado ${est}">${ESTADOS[est]}</span>
              <small>${pr.desde || pr.hasta ? `${pr.desde ? 'Desde ' + fechaCorta(pr.desde) : ''} ${pr.hasta ? 'hasta ' + fechaCorta(pr.hasta) : ''}` : 'Sin fechas'}</small>
              <span class="acciones-promo"><button type="button" class="p-boton chico" data-pa="pausar">${pr.activa ? 'Pausar' : 'Activar'}</button><button type="button" class="p-boton chico" data-pa="editar">Editar</button><button type="button" class="p-boton chico" data-pa="duplicar">Duplicar</button><button type="button" class="p-boton chico peligro" data-pa="borrar">Eliminar</button></span>
            </div>
          </div>`; }).join('') || '<p class="vacio">Aún no hay promociones. Crea la primera.</p>'}
      </div>`;
    $('#nueva-promo').addEventListener('click', () => editorPromo(null));
    $('.promos-lista').addEventListener('click', async (e) => {
      const b = e.target.closest('[data-pa]'); if (!b) return;
      const pr = promos.find((x) => x.id === b.closest('.promo-item').dataset.id); const a = b.dataset.pa;
      if (a === 'editar') return editorPromo(pr);
      if (a === 'pausar') { const n = { ...pr, activa: !pr.activa }; if (await guardarPromo(n, `${n.activa ? 'Se activó' : 'Se pausó'} la promoción "${pr.titulo}"`)) vistaPromos(); }
      if (a === 'duplicar') { const n = { ...pr, id: nuevoId(pr.titulo), titulo: pr.titulo + ' (copia)', activa: false }; if (await guardarPromo(n, `Se duplicó "${pr.titulo}"`)) { vistaPromos(); aviso('Copia creada (pausada)'); } }
      if (a === 'borrar' && confirm(`¿Eliminar la promoción "${pr.titulo}"?`)) { if (await intentar(async () => { await A.borrarPromo(pr.id); return true; })) { promos = promos.filter((x) => x.id !== pr.id); registrar('promo', `Se eliminó la promoción "${pr.titulo}"`); vistaPromos(); aviso('Promoción eliminada'); } }
    });
  }
  async function guardarPromo(pr, texto) {
    if (!(await intentar(async () => { await A.guardarPromo(pr); return true; }))) return false;
    const i = promos.findIndex((x) => x.id === pr.id); if (i >= 0) promos[i] = pr; else promos.unshift(pr);
    registrar('promo', texto); return true;
  }
  function editorPromo(pr) {
    const nueva = !pr;
    const d = pr ? { ...pr } : { id: '', titulo: '', texto: '', etiqueta: '', estilo: 'negro', imagen: '', enlace: 'ofertas', boton: 'Ver ofertas', desde: '', hasta: '', activa: true };
    const dlg = $('#dialogo');
    dlg.innerHTML = `
      <form class="editor" id="form-promo">
        <h2>${nueva ? 'Nueva promoción' : 'Editar promoción'}</h2>
        <div class="vista-ancha" id="vista-promo"></div>
        <div class="editor-campos">
          <div class="dos-col">
            <label>Título<input name="titulo" required maxlength="60" value="${esc(d.titulo)}" placeholder="Fin de semana de whisky"></label>
            <label>Etiqueta corta<input name="etiqueta" maxlength="20" value="${esc(d.etiqueta)}" placeholder="-20%"></label>
          </div>
          <label>Texto<textarea name="texto" rows="2" maxlength="140" placeholder="Ej. Del viernes al domingo, 10% menos en toda la línea.">${esc(d.texto)}</textarea></label>
          <div class="dos-col">
            <label>Estilo<select name="estilo">${[['negro', 'Negro'], ['rojo', 'Rojo'], ['blanco', 'Blanco']].map(([v, t]) => `<option value="${v}" ${d.estilo === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
            <label>Botón<input name="boton" maxlength="24" value="${esc(d.boton)}"></label>
          </div>
          <label>Al presionar el botón ir a
            <select name="enlace">
              <option value="ofertas" ${d.enlace === 'ofertas' ? 'selected' : ''}>Todas las ofertas</option>
              <option value="catalogo.html" ${d.enlace === 'catalogo.html' ? 'selected' : ''}>Catálogo completo</option>
              ${CATEGORIAS.map((c) => `<option value="catalogo.html?cat=${c.id}" ${d.enlace === 'catalogo.html?cat=' + c.id ? 'selected' : ''}>Categoría: ${c.nombre}</option>`).join('')}
              <option value="sedes.html" ${d.enlace === 'sedes.html' ? 'selected' : ''}>Sedes</option>
            </select></label>
          <div class="dos-col">
            <label>Empieza<input type="date" name="desde" value="${esc(d.desde)}"></label>
            <label>Termina<input type="date" name="hasta" value="${esc(d.hasta)}"></label>
          </div>
          <label>Imagen de fondo (opcional)<input type="file" name="archivo" accept="image/*"><small>Se ve oscurecida detrás del texto.</small></label>
          ${d.imagen ? '<button type="button" class="p-boton chico" id="quitar-img">Quitar imagen</button>' : ''}
          <label class="check"><input type="checkbox" name="activa" ${d.activa ? 'checked' : ''}> Activa (visible cuando llegue su fecha)</label>
          <p class="error" id="err" role="alert" hidden></p>
        </div>
        <div class="editor-pie"><span></span><span><button type="button" class="p-boton fantasma" id="cancelar">Cancelar</button> <button type="submit" class="p-boton rojo">Guardar promoción</button></span></div>
      </form>`;
    const form = $('#form-promo');
    const leer = () => { const f = new FormData(form); return { ...d, titulo: (f.get('titulo') || '').trim(), etiqueta: (f.get('etiqueta') || '').trim(), texto: (f.get('texto') || '').trim(), estilo: f.get('estilo'), boton: (f.get('boton') || '').trim(), enlace: f.get('enlace'), desde: f.get('desde') || '', hasta: f.get('hasta') || '', activa: form.activa.checked }; };
    const vista = () => { $('#vista-promo').innerHTML = diapo(leer()); };
    form.addEventListener('input', (e) => { if (e.target.name !== 'archivo') vista(); });
    form.archivo.addEventListener('change', async () => { const f = form.archivo.files[0]; if (!f) return; try { aviso('Procesando imagen…'); d.imagen = await A.subirFoto(f); vista(); aviso('Imagen lista'); } catch (e) { aviso(e.message, 'error'); } });
    $('#quitar-img')?.addEventListener('click', (e) => { d.imagen = ''; e.target.remove(); vista(); });
    $('#cancelar').addEventListener('click', () => dlg.close());
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); const x = leer(); const err = $('#err');
      const problema = !x.titulo ? 'Falta el título.' : x.desde && x.hasta && x.hasta < x.desde ? 'La fecha final es anterior a la inicial.' : '';
      if (problema) { err.textContent = problema; err.hidden = false; return; }
      if (nueva) x.id = nuevoId(x.titulo);
      if (await guardarPromo(x, `${nueva ? 'Promoción nueva' : 'Se editó la promoción'}: "${x.titulo}"`)) { dlg.close(); vistaPromos(); aviso('Promoción guardada'); }
    });
    vista(); dlg.showModal();
  }

  /* ====================== HISTORIAL ====================== */
  const ICONOS = { precio: '$', oferta: '%', lote: '≡', agotado: '○', destacado: '★', nuevo: '+', editar: '✎', eliminar: '×', promo: '◆', ajustes: '⚙', deshacer: '↶' };
  async function vistaHistorial() {
    $('#contenido').innerHTML = '<p class="cargando">Cargando historial…</p>';
    const h = await intentar(() => A.historial(150), 'No se pudo cargar el historial') || [];
    $('#contenido').innerHTML = `
      <div class="barra-herramientas"><h2 class="p-titulo">Historial de cambios</h2></div>
      <p class="ayuda">Quién cambió qué y cuándo. Se guardan los últimos 150 movimientos.</p>
      <ul class="historial">${h.map((r) => `<li><span class="h-icono">${ICONOS[r.accion] || '•'}</span><div><strong>${esc(r.detalle)}</strong><small>${esc(r.usuario)} · ${new Date(r.creado).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small></div></li>`).join('') || '<li class="vacio">Todavía no hay cambios registrados.</li>'}</ul>`;
  }

  /* ====================== AJUSTES ====================== */
  function vistaAjustes() {
    const admin = puedeBorrar();
    $('#contenido').innerHTML = `
      <div class="barra-herramientas"><h2 class="p-titulo">Ajustes</h2></div>
      <form class="tarjeta-ajustes" id="form-ajustes">
        <h3>WhatsApp de cada sede</h3>
        <p class="ayuda">A estos números llegan los mensajes del botón "Hablar con un asesor" y de "Consultar" en cada producto.</p>
        ${SEDES.map((s) => `<label>${esc(s.nombre)} <small>(${esc(s.direccion)})</small><input name="wa-${s.id}" inputmode="tel" value="${esc((config.whatsapp[s.id] || '').replace(/^57/, ''))}" placeholder="3001234567"></label>`).join('')}
        <label>Mensaje por defecto<input name="mensaje" maxlength="120" value="${esc(config.mensaje)}"></label>
        <p class="error" id="err" role="alert" hidden></p>
        <button class="p-boton rojo" type="submit" ${admin ? '' : 'disabled'}>Guardar ajustes</button>${admin ? '' : '<small> Solo el administrador puede cambiar esto.</small>'}
      </form>
      <div class="tarjeta-ajustes">
        <h3>Copias y datos</h3>
        <p class="ayuda">${Datos.remoto ? 'Los datos viven en Supabase.' : 'Modo prueba: los datos viven en este navegador.'} Descarga una copia cuando quieras.</p>
        <button type="button" class="p-boton" id="exportar">Descargar copia (JSON)</button>
        ${admin ? `<button type="button" class="p-boton peligro" id="sembrar">${Datos.remoto ? 'Cargar catálogo de ejemplo' : 'Restablecer datos de ejemplo'}</button>` : ''}
      </div>`;
    $('#form-ajustes').addEventListener('submit', async (e) => {
      e.preventDefault(); const f = new FormData(e.target); const err = $('#err');
      const wa = {}; let malo = '';
      SEDES.forEach((s) => { const n = String(f.get('wa-' + s.id) || '').replace(/\D/g, '').replace(/^57(?=3)/, ''); if (n && !/^3\d{9}$/.test(n)) malo = `El número de ${s.nombre} debe tener 10 dígitos y empezar por 3.`; wa[s.id] = n ? '57' + n : ''; });
      if (malo) { err.textContent = malo; err.hidden = false; return; }
      err.hidden = true;
      const nueva = { ...config, whatsapp: wa, mensaje: String(f.get('mensaje') || '').trim() || config.mensaje };
      if (await intentar(async () => { await A.guardarConfig(nueva); return true; })) { config = nueva; registrar('ajustes', 'Se cambiaron los WhatsApp o el mensaje por defecto'); aviso('Ajustes guardados'); }
    });
    $('#exportar').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify({ exportado: new Date().toISOString(), productos, promociones: promos, config }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `casablanca-copia-${Datos.hoy()}.json`; a.click(); URL.revokeObjectURL(a.href);
    });
    $('#sembrar')?.addEventListener('click', async () => {
      if (!confirm(Datos.remoto ? 'Se cargarán los 20 productos de ejemplo (si ya existen con el mismo código se sobrescriben sus precios). ¿Continuar?' : 'Se borrarán los cambios de este navegador y volverán los datos de ejemplo. ¿Continuar?')) return;
      if (await intentar(async () => { await A.sembrar(); return true; })) { registrar('ajustes', 'Se cargó el catálogo de ejemplo'); [productos, promos] = await Promise.all([A.productos(), A.promos()]); aviso('Datos de ejemplo cargados'); }
    });
  }

  /* ---------- Arranque ---------- */
  (async () => {
    try { ses = await A.sesion(); } catch (e) { return pantallaEntrada(Datos.remoto ? 'No se pudo conectar con el servidor. Revisa config.js.' : e.message); }
    if (ses?.sinPerfil) return pantallaEntrada('Tu cuenta aún no tiene permisos. Pídele al administrador que te dé acceso.');
    if (ses) cargarTodo(); else pantallaEntrada();
  })();
})();
