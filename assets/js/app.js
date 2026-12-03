(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const sinTildes = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const nombreCat = (id) => CATEGORIAS.find((c) => c.id === id)?.nombre || '';
  const leer = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* modo privado */ } };
  const urlMapa = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  const botonAsesor = (clases = '') => `<button type="button" class="boton ${clases}" data-asesor>Hablar con un asesor</button>`;

  /* ---------- Cabecera y pie ---------- */
  const pagina = document.body.dataset.pagina;
  const enlaces = [['index.html', 'Inicio', 'inicio'], ['catalogo.html', 'Catálogo', 'catalogo'], ['sedes.html', 'Sedes', 'sedes']];
  const nav = enlaces.map(([h, t, id]) => `<a href="${h}"${id === pagina ? ' aria-current="page"' : ''}>${t}</a>`).join('');

  $('#cabecera').innerHTML = `
    <div class="contenedor barra">
      <a href="index.html" class="marca"><img src="assets/img/logo-marca.png" alt="Casablanca Store" width="2521" height="253"></a>
      <nav class="menu">${nav}</nav>
      ${botonAsesor('boton-cabecera')}
    </div>`;

  $('#pie').innerHTML = `
    <div class="contenedor pie-rejilla">
      <div><img class="pie-logo" src="assets/img/logo.png" alt="Casablanca Store, la casa de todos" width="2522" height="401"></div>
      <div><h4>Sedes</h4>${SEDES.map((s) => `<p><a href="sedes.html#${s.id}">${s.nombre}</a><br>${s.direccion}</p>`).join('')}</div>
      <div><h4>Síguenos</h4><p><a href="${SITE.instagram}" target="_blank" rel="noopener">Instagram ${SITE.instagramUsuario}</a></p>
        ${SEDES.filter((s) => s.facebook).map((s) => `<p><a href="${s.facebook}" target="_blank" rel="noopener">Facebook ${s.tipo}</a></p>`).join('')}</div>
    </div>
    <div class="legal">
      <p><strong>El exceso de alcohol es perjudicial para la salud.</strong> Prohíbese el expendio de bebidas embriagantes a menores de edad.</p>
      <p>© ${new Date().getFullYear()} ${SITE.nombre} · ${SITE.ciudad}</p>
    </div>`;

  /* ---------- Asesor (todavía sin función) ---------- */
  $$('[data-boton-asesor]').forEach((el) => (el.innerHTML = botonAsesor('lleno')));
  document.body.insertAdjacentHTML('beforeend', '<div class="aviso" role="status" aria-live="polite"></div>');
  let temporizador;
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-asesor]')) return;
    // Aquí se conectará el asesor (WhatsApp o chat) cuando el cliente lo defina.
    const aviso = $('.aviso');
    aviso.textContent = 'Muy pronto podrás hablar con un asesor';
    aviso.classList.add('visible');
    clearTimeout(temporizador);
    temporizador = setTimeout(() => aviso.classList.remove('visible'), 2600);
  });

  /* ---------- Catálogo ---------- */
  const tarjeta = (p) => `
    <article class="producto">
      <div class="vitrina">${p.foto ? `<img src="${p.foto}" alt="${p.nombre}" loading="lazy">` : ART.botella(p.cat)}</div>
      <p class="etiqueta">${nombreCat(p.cat)}</p>
      <h3>${p.nombre}</h3>
      <p class="detalle">${p.detalle}</p>
    </article>`;

  const categorias = $('#categorias');
  if (categorias) {
    categorias.innerHTML = CATEGORIAS.map((c) => `
      <a class="categoria" href="catalogo.html?cat=${c.id}">
        <div class="vitrina">${ART.botella(c.id)}</div><span>${c.nombre}</span>
      </a>`).join('');
  }

  const destacados = $('#destacados');
  if (destacados) destacados.innerHTML = PRODUCTOS.filter((p) => p.destacado).slice(0, 8).map(tarjeta).join('');

  const rejilla = $('#catalogo');
  if (rejilla) {
    const pedida = new URLSearchParams(location.search).get('cat');
    let cat = CATEGORIAS.some((c) => c.id === pedida) ? pedida : '';
    const buscador = $('#buscar');
    const filtros = $('#filtros');
    const pintar = () => {
      filtros.innerHTML = [{ id: '', nombre: 'Todo' }, ...CATEGORIAS]
        .map((c) => `<button type="button" data-cat="${c.id}" aria-pressed="${c.id === cat}">${c.nombre}</button>`).join('');
      const q = sinTildes(buscador.value.trim());
      const lista = PRODUCTOS.filter((p) => (!cat || p.cat === cat) && (!q || sinTildes(`${p.nombre} ${nombreCat(p.cat)}`).includes(q)));
      rejilla.innerHTML = lista.map(tarjeta).join('');
      $('#sin-resultados').hidden = lista.length > 0;
    };
    filtros.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      cat = b.dataset.cat;
      history.replaceState(null, '', cat ? `?cat=${cat}` : location.pathname);
      pintar();
    });
    buscador.addEventListener('input', pintar);
    pintar();
  }

  /* ---------- Sedes ---------- */
  const resumen = $('#sedes-resumen');
  if (resumen) {
    resumen.innerHTML = SEDES.map((s) => `
      <a class="sede-tarjeta" href="sedes.html#${s.id}">
        <p class="etiqueta">${s.tipo}</p><h3>${s.nombre}</h3><p>${s.direccion}<br>${SITE.ciudad}</p><span>Ver sede →</span>
      </a>`).join('');
  }

  const lista = $('#sedes');
  if (lista) {
    lista.innerHTML = SEDES.map((s) => `
      <section class="sede dos" id="${s.id}">
        <div>
          <p class="etiqueta">${s.tipo}</p>
          <h2>${s.nombre}</h2>
          <div class="dato"><h4>Dirección</h4><p>${s.direccion}<br>${SITE.ciudad}</p></div>
          ${s.telefono ? `<div class="dato"><h4>Teléfono</h4><p><a href="tel:+57${s.telefono.replace(/\D/g, '')}">${s.telefono}</a></p></div>` : ''}
          ${s.horario ? `<div class="dato"><h4>Horario</h4><p>${s.horario}</p></div>` : ''}
          ${s.mapa ? `<div class="acciones"><a class="boton" href="${urlMapa(s.mapa)}" target="_blank" rel="noopener">Cómo llegar</a></div>` : ''}
        </div>
        ${s.mapa
          ? `<iframe class="mapa" title="Mapa de ${s.nombre}" loading="lazy" src="https://www.google.com/maps?q=${encodeURIComponent(s.mapa)}&z=17&output=embed"></iframe>`
          : '<div class="mapa mapa-pendiente"><img src="assets/img/logo.png" alt="" width="2522" height="401"><p>Mapa disponible pronto</p></div>'}
      </section>`).join('');
    // Las sedes se pintan después de cargar, así que el salto al ancla se hace a mano.
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }

  /* ---------- Mayoría de edad ---------- */
  if (leer('cb-mayor') !== 'si') {
    document.body.insertAdjacentHTML('beforeend', `
      <dialog class="edad" id="edad" aria-labelledby="edad-titulo">
        <img src="assets/img/logo.png" alt="Casablanca Store" width="2522" height="401">
        <h2 id="edad-titulo">¿Eres mayor de edad?</h2>
        <p>Para entrar debes tener 18 años o más.</p>
        <div class="acciones"><button type="button" class="boton lleno" id="si">Sí, soy mayor</button><button type="button" class="boton" id="no">No</button></div>
        <small>El exceso de alcohol es perjudicial para la salud.</small>
      </dialog>`);
    const edad = $('#edad');
    edad.addEventListener('cancel', (e) => e.preventDefault());
    // Chrome cierra el diálogo al segundo Escape aunque se cancele: se vuelve a abrir.
    edad.addEventListener('close', () => { if (leer('cb-mayor') !== 'si' && edad.isConnected) edad.showModal(); });
    $('#si').addEventListener('click', () => { guardar('cb-mayor', 'si'); edad.remove(); });
    $('#no').addEventListener('click', () => {
      edad.innerHTML = '<h2>Lo sentimos</h2><p>Este sitio es solo para mayores de 18 años.</p>';
    });
    edad.showModal();
  }
})();
