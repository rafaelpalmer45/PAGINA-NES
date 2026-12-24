// Página de Equipos: primero las categorías en un acordeón; al elegir una
// (equipos.html#impresoras) se ven sus equipos en vitrina (uno a la vez) o en cuadrícula.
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

  // los datos cortos que caben en la ficha
  const datos = (p) => Object.entries(p.specs).filter(([k, x]) => k !== 'Garantía' && x.length <= 28).slice(0, 5).concat(garantia(p) ? [['Garantía', garantia(p)]] : []);
  let modo = 'vitrina';
  try { if (localStorage.getItem('nes-vista') === 'cuadricula') modo = 'cuadricula'; } catch { /* sin almacenamiento */ }

  const selector = () => `<div class="modos" role="group" aria-label="Forma de ver los equipos">${[
    ['vitrina', 'Vitrina', 'M3 7h3v10H3zM8 4h8v16H8zM18 7h3v10h-3z'],
    ['cuadricula', 'Cuadrícula', 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],
  ].map(([clave, nombre, trazo]) => `<button type="button" data-modo="${clave}" aria-pressed="${modo === clave}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${trazo}"/></svg>${nombre}</button>`).join('')}</div>`;

  const tarjeta = (p) => {
    const v = p.variantes[0];
    return `<article class="tarjeta-c">
      <button type="button" class="foto" data-ficha="${p.id}" aria-label="Ver ${p.nombre}"><img src="${imagen(p)}" alt="" loading="lazy"></button>
      <div class="cuerpo">
        <h2>${p.nombre}</h2>
        <ul>${datos(p).map(([k, x]) => `<li><span>${k}:</span> ${x}</li>`).join('')}</ul>
        <p class="precio-c"><span>${p.variantes.length > 1 ? v.nombre : 'Precio'}</span> ${soles(v.precio)}</p>
        <div class="botones-e">
          <button class="comprar" data-agregar="${p.id}">Agregar al carrito</button>
          <button class="ver" data-ficha="${p.id}">Ver ficha</button>
          <label><input type="checkbox" data-comparar="${p.id}"> Comparar</label>
        </div>
      </div>
    </article>`;
  };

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
    const specs = datos(p);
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
    // en la cuadrícula no se salta de sitio: un botón flotante lleva a la comparación
    const aviso = $('.ir-comparar', vista);
    if (aviso) {
      aviso.hidden = !elegidos.length;
      aviso.textContent = `Ver comparación (${elegidos.length}) ↓`;
    }
    zona.innerHTML = elegidos.length
      ? `<div class="comparacion-cab"><h2>Comparación</h2><p>${elegidos.length < 2 ? 'Marca «Comparar» en otro equipo para verlos lado a lado.' : `${elegidos.length} equipos`}</p><button class="fantasma" data-limpiar>Limpiar</button></div>${tablaComparacion(elegidos)}`
      : '';
  };
  const irAComparacion = (block) => $('.comparacion', vista).scrollIntoView({ behavior: calma.matches ? 'auto' : 'smooth', block });
  // tienda.js ya guardó la selección cuando llegan estos eventos
  document.addEventListener('change', (e) => {
    if (!e.target.dataset?.comparar) return;
    comparar();
    if (e.target.checked && escena) irAComparacion('nearest');
  });
  document.addEventListener('click', (e) => { if (e.target.closest('[data-limpiar]')) comparar(); });

  /* ---------- las categorías: paneles que se abren como un acordeón ---------- */
  const PANELES = [
    ['impresoras', 'e804', 'Impresoras', 'Térmicas de 58 y 80 mm, de etiquetas y portátiles.'],
    ['pantallas', 'u24', 'Pantallas', 'Computadoras táctiles All in One y terminales POS.'],
    ['lectores', '2d-ala', 'Lectores', 'Códigos de barras y QR, con cable o inalámbricos.'],
    ['gavetas', 'cash5b', 'Gavetas', 'Se abren al imprimir o con llave.'],
    ['combos', 'combo80', 'Combos', 'Impresora, lector y gaveta juntos.'],
    ['stickers', 'sticker-38x23', 'Stickers', 'Contómetros y stickers térmicos en once medidas.'],
  ];
  const conMouse = matchMedia('(hover: hover) and (pointer: fine)');
  let abierto = 0;

  const abrirPanel = (i) => {
    abierto = i;
    $$('.panel', vista).forEach((el, k) => el.classList.toggle('abierto', k === i));
  };

  const montarCategorias = () => {
    vista.innerHTML = `<section class="categorias">
        <header>
          <h1>Elige tu equipo</h1>
          <button type="button" class="fantasma" data-asesor="los equipos">Consultar con un asesor</button>
        </header>
        <div class="acordeon">${PANELES.map(([clave, id, nombre, linea], i) => `<a class="panel${i === abierto ? ' abierto' : ''}" href="#${clave}" style="--letras:${nombre.length}" draggable="false">
            <img src="${imagen(porId(id))}" alt="" draggable="false">
            <span class="rotulo"><span class="pie">
              <small aria-hidden="true">${String(i + 1).padStart(2, '0')}</small>
              <strong>${nombre}</strong>
              <span class="detalle">${linea} <b>Ver equipos →</b></span>
            </span></span>
          </a>`).join('')}</div>
      </section>`;
    $$('.panel', vista).forEach((el, i) => {
      el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') abrirPanel(i); });
      el.addEventListener('focus', () => { if (el.matches(':focus-visible')) abrirPanel(i); });
      // con el dedo, el primer toque abre el panel y el segundo entra
      el.addEventListener('click', (e) => {
        if (conMouse.matches || i === abierto || e.detail === 0) return;
        e.preventDefault();
        abrirPanel(i);
      });
    });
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
    document.body.classList.toggle('en-cuadricula', !!elegida && modo === 'cuadricula');
    escena = null;
    if (!elegida) return montarCategorias();
    const cats = CATEGORIAS[elegida][1];
    lista = cats.flatMap((c) => productos.filter((p) => p.cat === c));
    actual = 0;
    if (modo === 'cuadricula') {
      vista.innerHTML = `${selector()}
        <h1 class="solo-lector">${CATEGORIAS[elegida][0]}</h1>
        <div class="cuadricula">${lista.map(tarjeta).join('')}</div>
        <section class="comparacion" aria-live="polite" hidden></section>
        <button type="button" class="ir-comparar" hidden></button>`;
      pintarBandeja();
      comparar();
    } else montarVitrina(elegida);
    $('.submenu a[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  };

  const montarVitrina = (elegida) => {
    vista.innerHTML = `${selector()}<div class="producto escaparate${lista.length < 2 ? ' solo' : ''}" role="region" aria-roledescription="carrusel" aria-label="${CATEGORIAS[elegida][0]}">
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
  };

  /* ---------- pasar de equipo: flechas, teclado y deslizar ---------- */
  let inicio = null, deslizado = false;
  vista.addEventListener('click', (e) => {
    const cambio = e.target.closest('[data-modo]');
    if (cambio) {
      if (cambio.dataset.modo === modo) return;
      modo = cambio.dataset.modo;
      try { localStorage.setItem('nes-vista', modo); } catch { /* sin almacenamiento */ }
      mostrar();
      return $(`[data-modo="${modo}"]`, vista).focus({ preventScroll: true });
    }
    if (e.target.closest('.ir-comparar')) return irAComparacion('start');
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

  addEventListener('hashchange', () => { scrollTo({ top: 0, behavior: 'instant' }); mostrar(); });
  mostrar();
})();
