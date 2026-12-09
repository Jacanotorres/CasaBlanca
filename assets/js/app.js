(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const sinTildes = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Solo rutas del sitio, https o fotos subidas desde el panel.
  const urlSegura = (u) => (/^(https:\/\/|data:image\/|assets\/|catalogo\.html|sedes\.html|index\.html)/.test(u || '') ? u : '');
  const nombreCat = (id) => (id === 'ofertas' ? 'Ofertas' : CATEGORIAS.find((c) => c.id === id)?.nombre || '');
  const leer = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* modo privado */ } };
  const urlMapa = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  const botonAsesor = (clases = '') => `<button type="button" class="boton ${clases}" data-asesor>Hablar con un asesor</button>`;
  const { dinero, enOferta, precioFinal, descuento } = Datos;

  let CONFIG = { whatsapp: {}, mensaje: '' };
  let PRODUCTOS_VIVOS = [];
  const numero = (sede) => (CONFIG.whatsapp[sede.id] || sede.whatsapp || '').replace(/\D/g, '');

  /* ---------- Cabecera y pie ---------- */
  const pagina = document.body.dataset.pagina;
  const enlaces = [['index.html', 'Inicio', 'inicio'], ['catalogo.html', 'Catálogo', 'catalogo'], ['catalogo.html?cat=ofertas', 'Ofertas', 'ofertas'], ['sedes.html', 'Sedes', 'sedes']];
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
      <div><h4>Sedes</h4>${SEDES.map((s) => `<p><a href="sedes.html#${s.id}">${esc(s.nombre)}</a><br>${esc(s.direccion)}${s.telefono ? `<br>WhatsApp ${esc(s.telefono)}` : ''}</p>`).join('')}</div>
      <div><h4>Síguenos</h4><p><a href="${SITE.instagram}" target="_blank" rel="noopener">Instagram ${SITE.instagramUsuario}</a></p>
        ${SEDES.filter((s) => s.facebook).map((s) => `<p><a href="${s.facebook}" target="_blank" rel="noopener">Facebook ${esc(s.tipo)}</a></p>`).join('')}</div>
    </div>
    <div class="legal">
      <p><strong>El exceso de alcohol es perjudicial para la salud.</strong> Prohíbese el expendio de bebidas embriagantes a menores de edad.</p>
      <p>© ${new Date().getFullYear()} ${SITE.nombre} · ${SITE.ciudad} · <a class="discreto" href="panel.html">Acceso empleados</a></p>
    </div>`;

  /* ---------- Botones fijos: panel (a un lado) y WhatsApp ---------- */
  document.body.insertAdjacentHTML('beforeend', `
    <a class="lateral-panel" href="panel.html" title="Entrar al panel para editar los licores">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4"/></svg>
      <span>Panel<em class="lateral-extra"> empleados</em></span>
    </a>
    <button type="button" class="flotante-wa" data-asesor aria-label="Escríbenos por WhatsApp"><span class="icono-wa" aria-hidden="true"></span><span class="flotante-texto">Escríbenos</span></button>`);

  /* ---------- Asesor: WhatsApp de cada sede ---------- */
  $$('[data-boton-asesor]').forEach((el) => (el.innerHTML = botonAsesor('lleno')));
  document.body.insertAdjacentHTML('beforeend', `
    <dialog class="asesor-dialogo" id="asesor-dialogo" aria-labelledby="asesor-titulo">
      <button type="button" class="cerrar" aria-label="Cerrar" data-cerrar>×</button>
      <h2 id="asesor-titulo">Hablar con un asesor</h2>
      <p id="asesor-texto">Elige la sede con la que quieres hablar. Se abre WhatsApp.</p>
      <div class="asesor-sedes" id="asesor-sedes"></div>
    </dialog>`);
  const dialogoAsesor = $('#asesor-dialogo');
  const abrirAsesor = (mensaje, titulo) => {
    $('#asesor-titulo').textContent = titulo || 'Hablar con un asesor';
    $('#asesor-sedes').innerHTML = SEDES.map((s) => {
      const n = numero(s);
      const href = n ? `https://wa.me/${n}?text=${encodeURIComponent(mensaje || CONFIG.mensaje)}` : '';
      return `<a class="asesor-sede${href ? '' : ' sin-numero'}" ${href ? `href="${href}" target="_blank" rel="noopener"` : 'aria-disabled="true"'}>
        <span class="icono-wa" aria-hidden="true"></span>
        <span><strong>${esc(s.nombre)}</strong><small>${esc(s.direccion)}</small></span>
        <em>${href ? esc(n.replace(/^57/, '').replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3')) : 'Pronto'}</em>
      </a>`;
    }).join('');
    dialogoAsesor.showModal();
  };
  dialogoAsesor.addEventListener('click', (e) => { if (e.target === dialogoAsesor || e.target.closest('[data-cerrar]') || e.target.closest('a.asesor-sede')) dialogoAsesor.close(); });
  document.addEventListener('click', (e) => {
    const consulta = e.target.closest('[data-consultar]');
    if (consulta) {
      const p = PRODUCTOS_VIVOS.find((x) => x.id === consulta.dataset.consultar);
      if (p) abrirAsesor(`Hola Casablanca Store, quisiera consultar por ${p.nombre} (${p.detalle}) a ${dinero(precioFinal(p))}.`, 'Consultar este producto');
    } else if (e.target.closest('[data-asesor]')) abrirAsesor();
  });

  /* ---------- Tarjetas de producto ---------- */
  const tarjeta = (p) => {
    const oferta = enOferta(p);
    const foto = urlSegura(p.foto);
    return `
    <article class="producto${p.agotado ? ' agotado' : ''}">
      <div class="vitrina">
        ${oferta && !p.agotado ? `<span class="sello">-${descuento(p)}%</span>` : ''}
        ${p.agotado ? '<span class="sello agotado-sello">Agotado</span>' : ''}
        ${foto ? `<img src="${esc(foto)}" alt="${esc(p.nombre)}" loading="lazy">` : ART.botella(p.cat)}
      </div>
      <p class="etiqueta">${esc(nombreCat(p.cat))}</p>
      <h3>${esc(p.nombre)}</h3>
      <p class="detalle">${esc(p.detalle)}</p>
      ${p.precio ? `<p class="precio">${oferta ? `<s>${dinero(p.precio)}</s> <strong class="rojo">${dinero(p.precioOferta)}</strong>` : `<strong>${dinero(p.precio)}</strong>`}</p>` : ''}
      <button type="button" class="boton chico" data-consultar="${esc(p.id)}"${p.agotado ? ' disabled' : ''}>${p.agotado ? 'Agotado' : '<span class="icono-wa" aria-hidden="true"></span>Consultar'}</button>
    </article>`;
  };
  const cats = (lista) => CATEGORIAS.filter((c) => lista.some((p) => p.cat === c.id));

  /* ---------- Promociones (carrusel de la portada) ---------- */
  // Botellas que acompañan una promoción sin imagen propia, según a dónde lleva su botón.
  const botellasDe = (pr, productos) => {
    const cat = /cat=([a-z-]+)/.exec(pr.enlace || '')?.[1];
    const lista = pr.enlace === 'ofertas' || cat === 'ofertas' ? productos.filter(enOferta)
      : cat ? productos.filter((p) => p.cat === cat) : productos.filter((p) => p.destacado);
    return lista.filter((p) => !p.agotado && urlSegura(p.foto)).slice(0, 3);
  };
  const pintarPromos = (promos, productos) => {
    const caja = $('#promos');
    if (!caja) return;
    if (!promos.length) { caja.hidden = true; return; }
    const enlaceDe = (pr) => (pr.enlace === 'ofertas' ? 'catalogo.html?cat=ofertas' : urlSegura(pr.enlace) || 'catalogo.html');
    caja.hidden = false;
    caja.innerHTML = `
      <div class="carrusel" aria-roledescription="carrusel" aria-label="Promociones">
        <div class="carrusel-pistas">
          ${promos.map((pr, i) => {
            const img = urlSegura(pr.imagen);
            const botellas = img ? [] : botellasDe(pr, productos);
            return `<article class="diapositiva estilo-${esc(pr.estilo)}${i === 0 ? ' activa' : ''}" aria-hidden="${i !== 0}">
              ${img ? `<img class="diapo-foto" src="${esc(img)}" alt="" loading="lazy">` : ''}
              <div class="diapo-texto">
                ${pr.etiqueta ? `<span class="etiqueta-promo">${esc(pr.etiqueta)}</span>` : ''}
                <h2>${esc(pr.titulo)}</h2>
                ${pr.texto ? `<p>${esc(pr.texto)}</p>` : ''}
                <a class="boton" href="${esc(enlaceDe(pr))}">${esc(pr.boton || 'Ver más')}</a>
              </div>
              ${botellas.length ? `<div class="diapo-botellas" aria-hidden="true">${botellas.map((p) => `<span><img src="${esc(urlSegura(p.foto))}" alt=""></span>`).join('')}</div>` : ''}
            </article>`;
          }).join('')}
        </div>
        ${promos.length > 1 ? `
          <button type="button" class="flecha izq" aria-label="Anterior">‹</button>
          <button type="button" class="flecha der" aria-label="Siguiente">›</button>
          <div class="puntos">${promos.map((_, i) => `<button type="button" aria-label="Promoción ${i + 1}" aria-current="${i === 0}"></button>`).join('')}</div>` : ''}
      </div>`;
    if (promos.length < 2) return;
    const diapos = $$('.diapositiva', caja); const puntos = $$('.puntos button', caja);
    let actual = 0; let reloj;
    const ir = (n) => {
      actual = (n + diapos.length) % diapos.length;
      diapos.forEach((d, i) => { d.classList.toggle('activa', i === actual); d.setAttribute('aria-hidden', i !== actual); });
      puntos.forEach((p, i) => p.setAttribute('aria-current', i === actual));
    };
    const arrancar = () => { clearInterval(reloj); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) reloj = setInterval(() => ir(actual + 1), 6500); };
    $('.flecha.izq', caja).addEventListener('click', () => { ir(actual - 1); arrancar(); });
    $('.flecha.der', caja).addEventListener('click', () => { ir(actual + 1); arrancar(); });
    puntos.forEach((p, i) => p.addEventListener('click', () => { ir(i); arrancar(); }));
    caja.addEventListener('mouseenter', () => clearInterval(reloj));
    caja.addEventListener('mouseleave', arrancar);
    let inicioX = null;
    caja.addEventListener('touchstart', (e) => { inicioX = e.touches[0].clientX; clearInterval(reloj); }, { passive: true });
    caja.addEventListener('touchend', (e) => {
      const d = e.changedTouches[0].clientX - (inicioX ?? e.changedTouches[0].clientX);
      if (Math.abs(d) > 40) ir(actual + (d < 0 ? 1 : -1));
      arrancar();
    });
    arrancar();
  };

  /* ---------- Sedes ---------- */
  const pintarSedes = () => {
    const resumen = $('#sedes-resumen');
    if (resumen) {
      resumen.innerHTML = SEDES.map((s) => `
        <a class="sede-tarjeta" href="sedes.html#${s.id}">
          <p class="etiqueta">${esc(s.tipo)}</p><h3>${esc(s.nombre)}</h3><p>${esc(s.direccion)}<br>${SITE.ciudad}</p><span>Ver sede →</span>
        </a>`).join('');
    }
    const lista = $('#sedes');
    if (lista) {
      lista.innerHTML = SEDES.map((s) => `
        <section class="sede dos" id="${s.id}">
          <div>
            <p class="etiqueta">${esc(s.tipo)}</p>
            <h2>${esc(s.nombre)}</h2>
            <div class="dato"><h4>Dirección</h4><p>${esc(s.direccion)}<br>${SITE.ciudad}</p></div>
            ${numero(s) ? `<div class="dato"><h4>WhatsApp</h4><p><a href="https://wa.me/${numero(s)}" target="_blank" rel="noopener">${esc(s.telefono || numero(s))}</a></p></div>` : ''}
            ${s.horario ? `<div class="dato"><h4>Horario</h4><p>${esc(s.horario)}</p></div>` : ''}
            <div class="acciones">
              ${numero(s) ? `<a class="boton lleno" href="https://wa.me/${numero(s)}?text=${encodeURIComponent(CONFIG.mensaje)}" target="_blank" rel="noopener">Escribir por WhatsApp</a>` : ''}
              ${s.mapa ? `<a class="boton" href="${urlMapa(s.mapa)}" target="_blank" rel="noopener">Cómo llegar</a>` : ''}
            </div>
          </div>
          ${s.mapa
            ? `<iframe class="mapa" title="Mapa de ${esc(s.nombre)}" loading="lazy" src="https://www.google.com/maps?q=${encodeURIComponent(s.mapa)}&z=17&output=embed"></iframe>`
            : `<div class="mapa mapa-pendiente"><img src="assets/img/logo.png" alt="" width="2522" height="401"><p>Te compartimos la ubicación por WhatsApp</p>${numero(s) ? `<a class="boton claro" href="https://wa.me/${numero(s)}?text=${encodeURIComponent(`Hola Casablanca Store, ¿me comparten la ubicación de la ${s.nombre}?`)}" target="_blank" rel="noopener">Pedir ubicación</a>` : ''}</div>`}
        </section>`).join('');
      if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  };
  pintarSedes();

  /* ---------- Datos vivos: portada y catálogo ---------- */
  Datos.cargar().then(({ productos, promos, config }) => {
    PRODUCTOS_VIVOS = productos; CONFIG = config;
    pintarSedes(); // los números de WhatsApp pueden venir del panel
    pintarPromos(promos, productos);

    const categorias = $('#categorias');
    if (categorias) {
      categorias.innerHTML = CATEGORIAS.map((c) => {
        const suyos = productos.filter((p) => p.cat === c.id);
        const n = suyos.length;
        const muestra = urlSegura((suyos.find((p) => p.destacado && p.foto) || suyos.find((p) => p.foto))?.foto);
        return `<a class="categoria" href="catalogo.html?cat=${c.id}"><div class="vitrina">${muestra ? `<img src="${esc(muestra)}" alt="" loading="lazy">` : ART.botella(c.id)}</div><span>${c.nombre}</span><small>${n} ${n === 1 ? 'producto' : 'productos'}</small></a>`;
      }).join('');
    }

    const ofertas = $('#ofertas');
    if (ofertas) {
      const lista = productos.filter((p) => enOferta(p) && !p.agotado).slice(0, 4);
      $('#ofertas-seccion').hidden = !lista.length;
      ofertas.innerHTML = lista.map(tarjeta).join('');
    }
    const destacados = $('#destacados');
    if (destacados) destacados.innerHTML = productos.filter((p) => p.destacado).slice(0, 8).map(tarjeta).join('');

    const rejilla = $('#catalogo');
    if (rejilla) {
      const pedida = new URLSearchParams(location.search).get('cat');
      let cat = pedida === 'ofertas' || CATEGORIAS.some((c) => c.id === pedida) ? pedida : '';
      let orden = '';
      const buscador = $('#buscar'); const filtros = $('#filtros'); const selOrden = $('#orden');
      const comparar = { menor: (a, b) => precioFinal(a) - precioFinal(b), mayor: (a, b) => precioFinal(b) - precioFinal(a), nombre: (a, b) => a.nombre.localeCompare(b.nombre, 'es') };
      const ordenar = (l) => (orden ? [...l].sort(comparar[orden]) : l);
      const bloque = (id, nombre, items) => `
        <section class="grupo" id="cat-${id}">
          <div class="grupo-cabecera"><h2>${esc(nombre)}</h2><span>${items.length} ${items.length === 1 ? 'producto' : 'productos'}</span></div>
          <div class="productos">${ordenar(items).map(tarjeta).join('')}</div>
        </section>`;
      const pintar = () => {
        const nOfertas = productos.filter(enOferta).length;
        filtros.innerHTML = [{ id: '', nombre: 'Todo' }, ...(nOfertas ? [{ id: 'ofertas', nombre: `Ofertas (${nOfertas})`, rojo: true }] : []), ...CATEGORIAS]
          .map((c) => `<button type="button" data-cat="${c.id}" class="${c.rojo ? 'chip-oferta' : ''}" aria-pressed="${c.id === cat}">${c.nombre}</button>`).join('');
        const q = sinTildes(buscador.value.trim());
        const lista = productos.filter((p) => (!q || sinTildes(`${p.nombre} ${p.detalle} ${nombreCat(p.cat)}`).includes(q)) && (cat === 'ofertas' ? enOferta(p) : !cat || p.cat === cat));
        rejilla.innerHTML = cat === 'ofertas'
          ? (lista.length ? bloque('ofertas', 'Ofertas', lista) : '')
          : cats(lista).map((c) => bloque(c.id, c.nombre, lista.filter((p) => p.cat === c.id))).join('');
        $('#sin-resultados').hidden = lista.length > 0;
      };
      filtros.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        cat = b.dataset.cat;
        history.replaceState(null, '', cat ? `?cat=${cat}` : location.pathname);
        pintar();
      });
      selOrden.addEventListener('change', () => { orden = selOrden.value; pintar(); });
      buscador.addEventListener('input', pintar);
      pintar();
    }
  });

  /* ---------- Aparición suave al bajar ---------- */
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const mirador = new IntersectionObserver((vistos) => vistos.forEach((v) => {
      if (v.isIntersecting) { v.target.classList.add('visto'); mirador.unobserve(v.target); }
    }), { rootMargin: '0px 0px -40px' });
    $$('.titulo-seccion, .categorias, .sedes-resumen, .manifiesto').forEach((el) => { el.classList.add('aparece'); mirador.observe(el); });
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
