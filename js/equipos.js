// Página de Equipos: primero una rueda de categorías que gira con el scroll; al elegir una
// (equipos.html#impresoras) se abre el escaparate, que muestra un equipo a la vez.
(() => {
  const { $, $$, soles, productos, porId, pintarBandeja, tablaComparacion, calma } = window.NES;
  const CATEGORIAS = {
    impresoras: ['Impresoras térmicas', ['impresoras']],
    pantallas: ['Pantallas All in One', ['pantallas']],
    lectores: ['Lector de códigos', ['lectores']],
    gavetas: ['Gavetas de dinero', ['gavetas']],
    combos: ['Combos', ['combos']],
    stickers: ['Stickers y contómetros', ['insumos']],
  };
  // fotos que venían con fondo blanco
  const RECORTES = { rollo80: 'assets/img/recortes/rollo80.webp' };
  const menu = $('.submenu'), vista = $('#vista-cat');
  let lista = [], actual = 0, escena = null;

  const imagen = (p) => RECORTES[p.id] || p.imgs[0];
  // los stickers y el soporte no traen garantía en el catálogo
  const garantia = (p) => (/^(sticker|soporte)/.test(p.id) ? null : p.cat === 'insumos' ? '3 meses' : '1 año');

  const pintar = () => {
    const n = lista.length, p = lista[actual];
    $$('.puesto', escena).forEach((el, i) => {
      // distancia más corta al equipo actual: la fila da la vuelta
      let d = (i - actual + n) % n;
      if (d > n / 2) d -= n;
      const antes = Number(el.dataset.d);
      // el que cambia de lado salta sin cruzar la pantalla
      el.classList.toggle('salta', Math.abs(d - antes) > 1.5);
      el.dataset.d = d;
      el.style.setProperty('--d', Math.max(-2, Math.min(2, d)));
      el.classList.toggle('centro', d === 0);
      el.classList.toggle('lado', Math.abs(d) === 1);
      $('div', el).classList.toggle('foto', d === 0);
      el.tabIndex = Math.abs(d) <= 1 ? 0 : -1;
      el.setAttribute('aria-hidden', Math.abs(d) > 1);
    });
    $('.cuenta', escena).textContent = `${String(actual + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
    const specs = Object.entries(p.specs).filter(([k, x]) => k !== 'Garantía' && x.length <= 28).slice(0, 5).concat(garantia(p) ? [['Garantía', garantia(p)]] : []);
    const v = p.variantes[0];
    $('.ficha-e', escena).innerHTML = `
      <div class="cab-e">
        <div><h2>${p.nombre}</h2><p><strong>${soles(v.precio)}</strong>${p.variantes.length > 1 ? ` <span>${v.nombre}</span>` : ''}</p></div>
        <div class="botones-e">
          <label><input type="checkbox" data-comparar="${p.id}"> Comparar</label>
          <button class="ver" data-ficha="${p.id}">Ver ficha completa</button>
          <button class="comprar" data-agregar="${p.id}">Agregar al carrito</button>
        </div>
      </div>
      <dl>${specs.map(([k, x]) => `<div><dt>${k}</dt><dd>${x}</dd></div>`).join('')}</dl>`;
    pintarBandeja();
  };

  const ir = (i) => {
    actual = (i + lista.length) % lista.length;
    pintar();
  };

  /* ---------- la comparación aparece abajo apenas se marca «Comparar» ---------- */
  const comparar = () => {
    const zona = $('.comparacion', vista);
    if (!zona) return;
    let ids = [];
    try { ids = JSON.parse(localStorage.getItem('nes-comparar')) || []; } catch { /* sin almacenamiento */ }
    const elegidos = ids.map(porId).filter(Boolean);
    zona.hidden = !elegidos.length;
    zona.innerHTML = elegidos.length
      ? `<div class="comparacion-cab"><h2>Comparación</h2><p>${elegidos.length < 2 ? 'Marca «Comparar» en otro equipo para verlos lado a lado.' : `${elegidos.length} equipos`}</p><button class="fantasma" data-limpiar>Limpiar</button></div>${tablaComparacion(elegidos)}`
      : '';
  };
  // tienda.js ya guardó la selección cuando llegan estos eventos
  document.addEventListener('change', (e) => {
    if (!e.target.dataset?.comparar || !escena) return;
    comparar();
    if (e.target.checked) $('.comparacion', vista).scrollIntoView({ behavior: calma.matches ? 'auto' : 'smooth', block: 'nearest' });
  });
  document.addEventListener('click', (e) => { if (e.target.closest('[data-limpiar]')) comparar(); });

  /* ---------- la rueda de categorías ---------- */
  const RUEDA = [
    ['impresoras', 'e804', 'Impresoras', 'Ticketeras térmicas de 58 y 80 mm, impresoras de etiquetas, portátiles con Bluetooth.'],
    ['pantallas', 'u24', 'Pantallas', 'Computadoras táctiles All in One y terminales POS para llevar caja, inventario y reportes.'],
    ['lectores', '2d-ala', 'Lectores', 'Lectores de códigos de barras y QR: con cable, inalámbricos, de mostrador y de anillo.'],
    ['gavetas', 'cash5b', 'Gavetas', 'Gavetas de dinero que se abren al imprimir o con llave, y caja portátil.'],
    ['combos', 'combo80', 'Combos', 'Impresora, lector de códigos y gaveta juntos para abrir caja el mismo día.'],
    ['stickers', 'sticker-38x23', 'Stickers y rollos', 'Contómetros de 58 y 80 mm y stickers térmicos en once medidas.'],
  ];
  let rueda = null;

  const girar = () => {
    if (!rueda) return;
    const { caja, disco, platos } = rueda;
    const r = caja.getBoundingClientRect();
    const avance = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))) * (RUEDA.length - 1);
    // cada categoría se queda quieta un momento antes de dar paso a la siguiente
    const base = Math.floor(avance), t = Math.min(1, Math.max(0, (avance - base - 0.2) / 0.6));
    const pos = calma.matches ? Math.round(avance) : base + t * t * (3 - 2 * t);
    const movil = innerWidth < 800, W = disco.clientWidth, H = disco.clientHeight;
    const radio = movil ? W * 0.86 : Math.min(W * 0.46, H * 0.85);
    const cx = movil ? W / 2 : W * 0.66 + radio, cy = movil ? H * 0.72 + radio : H / 2;
    const centro = movil ? -Math.PI / 2 : Math.PI;
    disco.style.setProperty('--cx', `${cx}px`);
    disco.style.setProperty('--cy', `${cy}px`);
    disco.style.setProperty('--r', `${radio}px`);
    platos.forEach((b, i) => {
      const d = i - pos, a = centro + d * (movil ? 0.64 : 0.66);
      b.style.transform = `translate(${cx + Math.cos(a) * radio}px, ${cy + Math.sin(a) * radio}px) translate(-50%, -50%) scale(${1 - Math.min(0.52, Math.abs(d) * 0.52)})`;
      b.style.opacity = Math.min(1, Math.max(0, 1.25 - Math.abs(d) * 0.75));
      b.style.visibility = Math.abs(d) > 1.6 ? 'hidden' : '';
    });
    const i = Math.round(pos);
    if (i === rueda.actual) return;
    rueda.actual = i;
    const [clave, , corto, descripcion] = RUEDA[i];
    const nombre = $('h3', caja), linea = $('.linea-v', caja), ver = $('.acciones-v a', caja);
    nombre.textContent = corto;
    linea.textContent = descripcion;
    ver.href = `#${clave}`;
    ver.textContent = `Ver ${corto.toLowerCase()}`;
    platos.forEach((b, k) => { b.tabIndex = k === i ? 0 : -1; });
    $$('.puntos-v i', caja).forEach((el, k) => el.classList.toggle('activo', k === i));
    if (!calma.matches) [nombre, linea].forEach((el) => el.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.23,1,.32,1)' }));
  };

  const montarRueda = () => {
    vista.innerHTML = `<div class="vitrina rueda" role="region" aria-label="Elige una categoría">
        <div class="escena-v">
          <h1 class="solo-lector">Equipos</h1>
          <div class="disco"><i class="aro"></i>${RUEDA.map(([clave, id, corto]) => `<a class="plato-v" href="#${clave}" draggable="false" aria-label="Ver ${corto.toLowerCase()}"><img src="${porId(id).imgs[0]}" alt="" draggable="false"></a>`).join('')}</div>
          <div class="info-v">
            <h3></h3>
            <p class="linea-v"></p>
            <div class="acciones-v"><a class="contacto" href="#impresoras">Ver impresoras</a></div>
            <div class="puntos-v" aria-hidden="true">${RUEDA.map(() => '<i></i>').join('')}</div>
          </div>
        </div>
      </div>`;
    const caja = $('.rueda', vista);
    rueda = { caja, disco: $('.disco', caja), platos: $$('.plato-v', caja), actual: -1 };
    girar();
  };

  const mostrar = () => {
    const clave = location.hash.slice(1);
    const elegida = Object.hasOwn(CATEGORIAS, clave) ? clave : null;
    $$('a', menu).forEach((a) => {
      if (a.hash === `#${elegida}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    menu.hidden = !elegida;
    document.body.classList.toggle('en-escaparate', !!elegida);
    rueda = null;
    escena = null;
    if (!elegida) return montarRueda();
    const cats = CATEGORIAS[elegida][1];
    lista = cats.flatMap((c) => productos.filter((p) => p.cat === c));
    actual = 0;
    vista.innerHTML = `<div class="producto escaparate${lista.length < 2 ? ' solo' : ''}" role="region" aria-roledescription="carrusel" aria-label="${CATEGORIAS[elegida][0]}">
        <h1 class="solo-lector">${CATEGORIAS[elegida][0]}</h1>
        <p class="cuenta" aria-live="polite"></p>
        <div class="carril">${lista.map((p, i) => `<button type="button" class="puesto" data-i="${i}" data-d="0" aria-label="${p.nombre}"><div><img src="${imagen(p)}" alt="" draggable="false"></div></button>`).join('')}</div>
        <button type="button" class="flecha antes" data-paso="-1" aria-label="Equipo anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5 7.5 12l7 7"/></svg></button>
        <button type="button" class="flecha despues" data-paso="1" aria-label="Equipo siguiente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 5 7 7-7 7"/></svg></button>
        <section class="ficha-e"></section>
      </div>
      <section class="comparacion" aria-live="polite" hidden></section>`;
    escena = $('.escaparate', vista);
    pintar();
    comparar();
    $('.submenu a[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  };

  /* ---------- pasar de equipo: flechas, teclado y deslizar ---------- */
  let inicio = null, deslizado = false;
  vista.addEventListener('click', (e) => {
    const paso = e.target.closest('[data-paso]');
    if (paso) return ir(actual + Number(paso.dataset.paso));
    const puesto = e.target.closest('.puesto');
    if (!puesto || deslizado) return;
    const i = Number(puesto.dataset.i);
    if (i === actual) $('[data-ficha]', escena).click();
    else ir(i);
  });
  vista.addEventListener('pointerdown', (e) => {
    deslizado = false;
    inicio = e.target.closest('.carril') ? { x: e.clientX, id: e.pointerId } : null;
  });
  addEventListener('pointerup', (e) => {
    if (!inicio || e.pointerId !== inicio.id) return;
    const dx = e.clientX - inicio.x;
    inicio = null;
    if (Math.abs(dx) < 45 || lista.length < 2) return;
    deslizado = true;
    ir(actual + (dx < 0 ? 1 : -1));
  });
  addEventListener('pointercancel', () => { inicio = null; });
  document.addEventListener('keydown', (e) => {
    if (!escena || document.querySelector('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') ir(actual + 1);
    else if (e.key === 'ArrowLeft') ir(actual - 1);
  });

  let pendiente = false;
  const pedir = () => { if (rueda && !pendiente) { pendiente = true; requestAnimationFrame(() => { pendiente = false; girar(); }); } };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  addEventListener('hashchange', () => { scrollTo({ top: 0, behavior: 'instant' }); mostrar(); });
  mostrar();
})();
