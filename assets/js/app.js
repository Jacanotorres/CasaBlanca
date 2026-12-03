(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const wa = (texto) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(texto)}`;
  const pesos = (n) => '$' + n.toLocaleString('es-CO');
  const sinTildes = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const nombreCat = (id) => CATEGORIAS.find((c) => c.id === id)?.nombre || '';
  const leer = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* modo privado */ } };

  /* ---------- Cabecera y pie ---------- */
  const pagina = document.body.dataset.pagina;
  const enlaces = [['index.html', 'Inicio', 'inicio'], ['catalogo.html', 'Catálogo', 'catalogo'], ['contacto.html', 'Contacto', 'contacto']];
  const nav = enlaces.map(([h, t, id]) => `<a href="${h}"${id === pagina ? ' aria-current="page"' : ''}>${t}</a>`).join('');

  $('#cabecera').innerHTML = `
    <div class="contenedor barra">
      <a href="index.html" class="marca"><img src="assets/img/logo-marca.png" alt="Casablanca Store" width="2521" height="253"></a>
      <nav class="menu">${nav}</nav>
      <button class="boton boton-pedido" type="button" data-abrir-pedido>Mi pedido <span class="contador">0</span></button>
    </div>`;

  $('#pie').innerHTML = `
    <div class="contenedor pie-rejilla">
      <div><img class="pie-logo" src="assets/img/logo.png" alt="Casablanca Store, la casa de todos" width="2522" height="401"></div>
      <div><h4>Visítanos</h4><p>${SITE.direccion}<br>${SITE.ciudad}${SITE.horario ? '<br>' + SITE.horario : ''}</p></div>
      <div><h4>Escríbenos</h4><p><a href="${wa('Hola Casablanca, quiero hacer un pedido.')}" target="_blank" rel="noopener">WhatsApp ${SITE.telefonoVisible}</a><br><a href="${SITE.instagram}" target="_blank" rel="noopener">Instagram ${SITE.instagramUsuario}</a></p></div>
    </div>
    <div class="legal">
      <p><strong>El exceso de alcohol es perjudicial para la salud.</strong> Prohíbese el expendio de bebidas embriagantes a menores de edad.</p>
      <p>© ${new Date().getFullYear()} ${SITE.nombre}</p>
    </div>`;

  /* ---------- Pedido ---------- */
  let pedido = {};
  try { pedido = JSON.parse(leer('cb-pedido') || '{}'); } catch { pedido = {}; }
  Object.keys(pedido).forEach((id) => { if (!PRODUCTOS.some((p) => p.id === id)) delete pedido[id]; });

  document.body.insertAdjacentHTML('beforeend', `
    <dialog class="panel" id="panel" aria-label="Mi pedido">
      <div class="panel-cab"><h3>Mi pedido</h3><button type="button" class="cerrar" data-cerrar aria-label="Cerrar">×</button></div>
      <div class="panel-lista"></div>
      <div class="panel-pie"></div>
    </dialog>
    <div class="aviso" role="status" aria-live="polite"></div>`);
  const panel = $('#panel');

  function pintarPedido() {
    const items = Object.entries(pedido).map(([id, n]) => ({ ...PRODUCTOS.find((p) => p.id === id), n }));
    $$('.contador').forEach((c) => (c.textContent = items.reduce((s, i) => s + i.n, 0)));
    $('.panel-lista').innerHTML = items.length
      ? items.map((i) => `
        <div class="linea">
          <div><strong>${i.nombre}</strong><small>${i.detalle}${i.precio ? ' · ' + pesos(i.precio) : ''}</small></div>
          <div class="cantidad">
            <button type="button" data-menos="${i.id}" aria-label="Quitar uno">−</button><span>${i.n}</span>
            <button type="button" data-mas="${i.id}" aria-label="Agregar uno">+</button>
          </div>
        </div>`).join('')
      : '<p class="vacio">Tu pedido está vacío.</p>';
    if (!items.length) {
      $('.panel-pie').innerHTML = '<a class="boton lleno" href="catalogo.html">Ver catálogo</a>';
      return;
    }
    const completos = items.every((i) => i.precio);
    const total = items.reduce((s, i) => s + (i.precio || 0) * i.n, 0);
    const texto = `Hola Casablanca, quiero pedir:\n${items.map((i) => `• ${i.n} x ${i.nombre} (${i.detalle})`).join('\n')}${completos ? `\nTotal: ${pesos(total)}` : '\n¿Me confirman precio y disponibilidad?'}`;
    $('.panel-pie').innerHTML = `
      ${completos ? `<p class="total">Total <strong>${pesos(total)}</strong></p>` : '<p class="nota">Precio y disponibilidad se confirman por WhatsApp.</p>'}
      <a class="boton lleno" href="${wa(texto)}" target="_blank" rel="noopener">Enviar por WhatsApp</a>`;
  }

  let temporizador;
  function avisar(texto) {
    const a = $('.aviso');
    a.textContent = texto;
    a.classList.add('visible');
    clearTimeout(temporizador);
    temporizador = setTimeout(() => a.classList.remove('visible'), 1800);
  }

  function cambiar(id, delta) {
    pedido[id] = (pedido[id] || 0) + delta;
    if (pedido[id] <= 0) delete pedido[id];
    guardar('cb-pedido', JSON.stringify(pedido));
    pintarPedido();
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (e.target === panel) return panel.close();   // clic en el fondo
    if (!b) return;
    if (b.dataset.agregar) { cambiar(b.dataset.agregar, 1); avisar('Agregado a tu pedido'); }
    if (b.dataset.mas) cambiar(b.dataset.mas, 1);
    if (b.dataset.menos) cambiar(b.dataset.menos, -1);
    if (b.hasAttribute('data-abrir-pedido')) panel.showModal();
    if (b.hasAttribute('data-cerrar')) panel.close();
  });

  /* ---------- Productos ---------- */
  const tarjeta = (p) => `
    <article class="producto">
      <div class="vitrina">${p.foto ? `<img src="${p.foto}" alt="${p.nombre}" loading="lazy">` : ART.botella(p.cat)}</div>
      <p class="etiqueta">${nombreCat(p.cat)}</p>
      <h3>${p.nombre}</h3>
      <p class="detalle">${p.detalle} · ${p.precio ? pesos(p.precio) : 'Precio por WhatsApp'}</p>
      <button class="boton" type="button" data-agregar="${p.id}">Agregar</button>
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
      $('#preguntar').href = wa(`Hola Casablanca, ¿tienen ${buscador.value.trim() || nombreCat(cat) || 'este producto'}?`);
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

  /* ---------- Contacto ---------- */
  $$('[data-wa]').forEach((a) => { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-dato]').forEach((el) => (el.textContent = SITE[el.dataset.dato]));

  const mapa = $('#mapa');
  if (mapa) mapa.src = `https://www.google.com/maps?q=${encodeURIComponent(SITE.mapa)}&z=17&output=embed`;

  const formulario = $('#formulario');
  if (formulario) {
    formulario.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = new FormData(formulario);
      window.open(wa(`Hola Casablanca, soy ${d.get('nombre')}.\nMotivo: ${d.get('motivo')}\n${d.get('mensaje')}`), '_blank', 'noopener');
    });
  }

  if (SITE.horario) $$('[data-horario]').forEach((el) => (el.hidden = false));

  pintarPedido();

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
