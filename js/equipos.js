// Página de Equipos: escaparate que muestra un equipo a la vez. El submenú filtra por categoría (equipos.html#impresoras).
(() => {
  const { $, $$, soles, productos, porId, pintarBandeja } = window.NES;
  const CATEGORIAS = {
    impresoras: ['Impresoras térmicas', ['impresoras', 'insumos']],
    pantallas: ['Pantallas All in One', ['pantallas']],
    lectores: ['Lector de códigos', ['lectores']],
    gavetas: ['Gavetas de dinero', ['gavetas']],
    combos: ['Combos', ['combos']],
  };
  // la palabra gigante que queda detrás de cada equipo
  const PALABRAS = { impresoras: 'IMPRIME', insumos: 'ROLLOS', pantallas: 'CONTROLA', lectores: 'ESCANEA', gavetas: 'GUARDA', combos: 'COMBOS' };
  // fotos que venían con fondo blanco
  const RECORTES = { rollo80: 'assets/img/recortes/rollo80.webp' };
  const menu = $('.submenu'), vista = $('#vista-cat');
  const ORDEN = Object.values(CATEGORIAS).flatMap(([, cats]) => cats);
  let lista = [], actual = 0, escena = null;

  const imagen = (p) => RECORTES[p.id] || p.imgs[0];
  const garantia = (p) => (p.cat === 'insumos' ? '3 meses' : '1 año');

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
    const palabra = $('.palabra', escena), nueva = PALABRAS[p.cat];
    if (palabra.textContent !== nueva) {
      palabra.textContent = nueva;
      palabra.style.setProperty('--letras', nueva.length);
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) palabra.animate([{ opacity: 0, translate: '0 40px' }, { opacity: 1, translate: '0 0' }], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
    $('.cuenta', escena).textContent = `${String(actual + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
    const specs = Object.entries(p.specs).filter(([, x]) => x.length <= 28).slice(0, 5).concat([['Garantía', garantia(p)]]);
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

  const mostrar = () => {
    const clave = location.hash.slice(1);
    const elegida = Object.hasOwn(CATEGORIAS, clave) ? clave : null;
    $$('a', menu).forEach((a) => {
      if (a.hash === `#${elegida}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    const cats = elegida ? CATEGORIAS[elegida][1] : ORDEN;
    lista = cats.flatMap((c) => productos.filter((p) => p.cat === c));
    actual = 0;
    vista.innerHTML = `<div class="producto escaparate${lista.length < 2 ? ' solo' : ''}" role="region" aria-roledescription="carrusel" aria-label="${elegida ? CATEGORIAS[elegida][0] : 'Equipos'}">
        <h1 class="solo-lector">${elegida ? CATEGORIAS[elegida][0] : 'Equipos'}</h1>
        <p class="palabra" aria-hidden="true"></p>
        <p class="cuenta" aria-live="polite"></p>
        <div class="carril">${lista.map((p, i) => `<button type="button" class="puesto" data-i="${i}" data-d="0" aria-label="${p.nombre}"><div><img src="${imagen(p)}" alt="" draggable="false"></div></button>`).join('')}</div>
        <button type="button" class="flecha antes" data-paso="-1" aria-label="Equipo anterior">←</button>
        <button type="button" class="flecha despues" data-paso="1" aria-label="Equipo siguiente">→</button>
        <section class="ficha-e"></section>
      </div>
      <div class="bandeja" hidden></div>`;
    escena = $('.escaparate', vista);
    pintar();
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
    if (document.querySelector('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') ir(actual + 1);
    else if (e.key === 'ArrowLeft') ir(actual - 1);
  });

  addEventListener('hashchange', () => { scrollTo({ top: 0, behavior: 'instant' }); mostrar(); });
  mostrar();
})();
