// Contenido y movimiento de la página: aparición, imán, franja de videos,
// texto letra a letra, lista de equipos y tarjetas apiladas del sistema.
(() => {
  const { $, $$, soles, productos, abrirCategoria } = window.NES;
  const calma = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 4. equipos ---------- */
  // [título, categorías que abre, descripción]
  const SERVICIOS = [
    ['Impresoras térmicas', ['impresoras'], 'Ticketeras de 58, 80 y 100 mm, portátiles o con corte automático.'],
    ['Gavetas de dinero', ['gavetas'], 'Gavetas con apertura electrónica al imprimir, y portátiles con llave para ferias y puestos.'],
    ['Lectores de códigos', ['lectores'], 'Lectores 1D y 2D, con cable, inalámbricos, de mostrador o en anillo, para códigos de barras y QR.'],
    ['Pantallas', ['pantallas'], 'Computadora táctil All in One para llevar caja, inventario y reportes en un solo equipo.'],
    ['Combos', ['combos'], 'Impresora, lector y gaveta juntos, listos para abrir caja el mismo día.'],
  ];
  const lista = $('[data-servicios]');
  if (lista) lista.innerHTML = SERVICIOS.map(([titulo, cats, desc], i) => {
    const minimo = Math.min(...productos.filter((p) => p.cat === cats[0]).map((p) => p.variantes[0].precio));
    const imagen = productos.find((p) => p.cat === cats[0]).imgs[0];
    return `<li class="aparece" style="--d:${i * 0.1}s"><button class="servicio" data-i="${i}" data-foto-fila="${imagen}">
      <span class="numero">${String(i + 1).padStart(2, '0')}</span>
      <span><b>${titulo}</b><span class="desc">${desc}</span></span>
      <span class="desde"><small>desde</small>${soles(minimo)}</span></button></li>`;
  }).join('');
  lista?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]');
    if (b) abrirCategoria(SERVICIOS[b.dataset.i][0], SERVICIOS[b.dataset.i][1]);
  });

  /* ---------- 5. sistema ---------- */
  const PROYECTOS = [
    { rubro: 'Sistema web · Tiendas y supermercados', nombre: 'NES Tiendas', linea: 'Códigos de barras, inventario por categorías, proveedores y ventas rápidas.', tono: '#0189C7',
      plan: 'web', fotos: ['tienda-1', 'tienda-2'], captura: 'tiendas', alt: 'Pantalla de ventas con el catálogo de productos' },
    { rubro: 'Sistema web · Restaurantes, bares y cafeterías', nombre: 'NES Restaurantes', linea: 'Mesas, cuentas, comandas, precuenta e inventario.', tono: '#02873A',
      plan: 'web', fotos: ['rest-1', 'rest-2'], captura: 'restaurantes', alt: 'Pantalla de ventas con las mesas libres' },
    { rubro: 'Sistema de facturación local', nombre: 'NES Sistema Local', linea: 'Vende con y sin internet y compra tus comprobantes en planes prepago.', tono: '#B35F00',
      plan: 'local', fotos: ['local-1', 'local-2'], funciones: [
        ['Facturación electrónica', 'Boletas, facturas y notas de venta.'],
        ['Ventas con y sin internet', 'Sincroniza al recuperar la conexión.'],
        ['Inventario y almacén', 'Stock en tiempo real y kardex valorizado.'],
        ['Caja y reportes', 'Apertura, cierre, arqueo y ganancias.'],
      ] },
  ];
  const zona = $('[data-proyectos]');
  if (zona) zona.innerHTML = PROYECTOS.map((p, i) => `<div class="marco"><article class="proyecto" style="--i:${i};--tono:${p.tono}">
      <div class="proyecto-cab"><span class="numero">${String(i + 1).padStart(2, '0')}</span>
        <div><small>${p.rubro}</small><h3>${p.nombre}</h3><p>${p.linea}</p></div>
        <span class="acciones-p"><button class="fantasma" data-plan="${p.plan}">Ver planes</button>
        <button class="fantasma" data-asesor="${p.nombre}">Cotizar sistema</button></span></div>
      <div class="galeria">
        <div class="izq">${p.fotos.map((f) => `<img src="assets/foto/${f}.jpg" alt="" loading="lazy">`).join('')}</div>
        ${p.captura ? `<img class="captura" src="assets/sistema/${p.captura}.webp" alt="${p.alt}" width="700" height="464" loading="lazy">`
    : `<ul class="pantalla">${p.funciones.map(([n, d]) => `<li><b>${n}</b>${d}</li>`).join('')}</ul>`}
      </div></article></div>`).join('');

  /* ---------- planes: web o local ---------- */
  const elegirPlan = (cual) => {
    $$('[data-tab]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab === cual));
    $$('[data-panel]').forEach((x) => { x.hidden = x.dataset.panel !== cual; });
  };
  $('#sistema')?.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-tab]'), ver = e.target.closest('[data-plan]');
    if (tab) elegirPlan(tab.dataset.tab);
    if (ver) { elegirPlan(ver.dataset.plan); $('#planes').scrollIntoView(); }
  });

  /* ---------- FadeIn ---------- */
  const vigia = new IntersectionObserver((entradas) => entradas.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('visto'); vigia.unobserve(e.target); }
  }), { rootMargin: '50px' });
  $$('.aparece').forEach((el) => vigia.observe(el));

  /* ---------- imán del retrato ---------- */
  const iman = $('.iman');
  if (iman && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener('mousemove', (e) => {
      if (calma.matches) return;
      const r = iman.parentElement.getBoundingClientRect(), margen = 150, fuerza = 3;
      const dentro = e.clientX > r.left - margen && e.clientX < r.right + margen && e.clientY > r.top - margen && e.clientY < r.bottom + margen;
      iman.style.transition = dentro ? 'transform .3s ease-out' : 'transform .6s ease-in-out';
      iman.style.transform = dentro
        ? `translate3d(${(e.clientX - (r.left + r.width / 2)) / fuerza}px, ${(e.clientY - (r.top + r.height / 2)) / fuerza}px, 0)`
        : 'translate3d(0, 0, 0)';
    }, { passive: true });
  }

  /* ---------- franja de videos ---------- */
  const franja = $('.franja'), cinta = $('[data-cinta]');
  const tomas = [28, 1, 29, 2, 30, 3, 31, 4, 32, 5, 33, 6, 34, 7, 35, 8, 36, 9, 37, 10, 38, 11, 39, 12, 40, 13, 41, 14, 42, 15, 43, 16, 44, 17, 45, 18, 46, 19, 47, 20, 48, 21, 49, 22, 50, 23, 51, 24, 52, 25, 53, 26, 54, 27, 55, 56, 57, 58, 59, 60, 61, 62, 63].map((n) => String(n).padStart(2, '0'));
  if (cinta) cinta.innerHTML = tomas
    .map((n) => `<div class="toma"><video src="assets/video/toma-${n}.mp4" poster="assets/video/toma-${n}.jpg" data-n="${+n - 1}" muted loop playsinline preload="none" aria-hidden="true"></video></div>`).join('');
  /* ---------- cinta curva: los videos pasan solos de un lado al otro ---------- */
  if (cinta) {
    const piezas = $$('.toma', cinta);
    let ancho = 0, paso = 0, radio = 0, fondo = 0, avance = 0, antes = 0;
    let quieta = false, visible = false, x0 = null, arrastrado = 0;
    const pintar = () => {
      const total = paso * piezas.length;
      piezas.forEach((p, i) => {
        const s = ((i * paso - avance) % total + total * 1.5) % total - total / 2;
        const g = s / radio;
        const fuera = Math.abs(g) > 1;
        p.style.visibility = fuera ? 'hidden' : '';
        // solo se reproducen los que están en pantalla
        const v = p.firstElementChild;
        const ver = visible && !calma.matches && !fuera && Math.abs(Math.sin(g) * radio) < ancho / 2 + paso;
        if (ver && v.paused) v.play().catch(() => {});
        else if (!ver && !v.paused) v.pause();
        // cilindro visto desde adentro: los de las orillas quedan más cerca y girados al centro
        if (!fuera) p.style.transform = `translateX(${Math.sin(g) * radio}px) translateZ(${(1 - Math.cos(g)) * fondo}px) rotateY(${-g}rad)`;
      });
    };
    const medir = () => {
      ancho = cinta.clientWidth;
      const w = piezas[0].offsetWidth;
      paso = w + Math.max(10, w * 0.1);
      radio = Math.max(ancho * 0.85, 520);
      fondo = radio * 0.95;
      cinta.style.perspective = `${radio * 1.25}px`;
      pintar();
    };
    const andar = (ahora) => {
      const dt = Math.min(64, ahora - antes) / 1000;
      antes = ahora;
      if (visible && !quieta && x0 === null && !calma.matches) { avance += dt * 45; pintar(); }
      requestAnimationFrame(andar);
    };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; pintar(); }, { rootMargin: '100px' }).observe(cinta);
    // se detiene mientras se mira un video y se puede arrastrar con el dedo o el mouse
    cinta.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse' && e.target.matches('video')) quieta = true; });
    cinta.addEventListener('pointerout', (e) => { if (e.pointerType === 'mouse') quieta = false; });
    cinta.addEventListener('pointerdown', (e) => { x0 = e.clientX; arrastrado = 0; });
    addEventListener('pointermove', (e) => {
      if (x0 === null) return;
      avance -= e.clientX - x0;
      arrastrado += Math.abs(e.clientX - x0);
      x0 = e.clientX;
      pintar();
    });
    const soltar = () => { x0 = null; };
    addEventListener('pointerup', soltar);
    addEventListener('pointercancel', soltar);
    cinta.addEventListener('click', (e) => { if (arrastrado > 8) e.stopPropagation(); }, true);
    addEventListener('resize', medir);
    medir();
    requestAnimationFrame((ahora) => { antes = ahora; andar(ahora); });
  }

  /* ---------- miniatura del video completo al pasar el mouse ---------- */
  // [video completo, segundo donde empieza cada clip]
  const ORIGEN = [[5, 15.5], [4, 3.6], [1, 22.2], [2, 1.5], [3, 0.1], [6, 1.5], [4, 0.6], [5, 3], [1, 29.2], [3, 4.1], [2, 9.5], [1, 12], [4, 6.2], [6, 8], [5, 10.8], [1, 3.3], [3, 7.8], [4, 11.7], [2, 15.5], [1, 24.3], [5, 16.3], [6, 14], [1, 31.2], [5, 4.3], [2, 21], [1, 34.2], [6, 40], [7, 2.4], [8, 0.9], [9, 0.2], [10, 1.5], [11, 7.1], [12, 4.1], [13, 5.0], [14, 7.1], [15, 10.0], [16, 0.4], [17, 0.3], [18, 60.2], [19, 43.8], [20, 2.9], [21, 1.9], [22, 17.2], [23, 18.8], [24, 0], [25, 3.5], [7, 9.2], [8, 12.3], [9, 5.0], [10, 16.5], [11, 12.5], [12, 14.3], [13, 13.0], [14, 17.9], [15, 5.6], [16, 3.2], [17, 5.5], [20, 26.3], [21, 25.1], [22, 1.6], [23, 14.4], [24, 2.5], [25, 6.5]];
  if (franja) {
    const previa = document.createElement('video');
    previa.className = 'previa';
    previa.muted = previa.loop = previa.playsInline = true;
    previa.setAttribute('aria-hidden', 'true');
    // el sonido se activa con un clic (o tocando el botón) y queda así para los siguientes
    const son = document.createElement('button');
    son.type = 'button';
    son.className = 'previa-son';
    son.hidden = true;
    document.body.append(previa, son);
    let sonido = false;
    const rotular = () => {
      const toque = matchMedia('(pointer: coarse)').matches;
      son.textContent = sonido ? '🔊 Sonido activado' : toque ? '🔇 Activar sonido' : '🔇 Clic para activar el sonido';
    };
    const alternar = () => {
      sonido = !sonido;
      previa.muted = !sonido;
      previa.play().catch(() => {});
      rotular();
    };
    // se baja entero para poder saltar al segundo exacto aunque el servidor no lo permita
    const bajados = {};
    const bajar = (v) => bajados[v] ??= fetch(`assets/video/completo-${v}.mp4?v=2`)
      .then((r) => r.blob()).then((b) => URL.createObjectURL(b));
    let actual = null, espera = 0;
    const cerrar = () => {
      clearTimeout(espera);
      actual = null;
      previa.classList.remove('activa');
      son.hidden = true;
      previa.pause();
    };
    const abrir = async (clip, x, y) => {
      const [v, seg] = ORIGEN[clip.dataset.n];
      const url = await bajar(v);
      if (actual !== clip) return;
      const ir = () => { previa.currentTime = seg; previa.muted = !sonido; previa.play().catch(() => { previa.muted = true; previa.play().catch(() => {}); }); };
      if (previa.src === url) ir();
      else { previa.src = url; previa.addEventListener('loadedmetadata', ir, { once: true }); }
      previa.classList.add('activa');
      const w = previa.offsetWidth, h = previa.offsetHeight;
      const izq = x + 24 + w < innerWidth ? x + 24 : x - 24 - w;
      previa.style.left = `${Math.max(8, Math.min(izq, innerWidth - w - 8))}px`;
      previa.style.top = `${Math.max(8, Math.min(y - h / 2, innerHeight - h - 8))}px`;
      son.style.left = `${parseFloat(previa.style.left) + w / 2}px`;
      son.style.top = `${parseFloat(previa.style.top) + h - 14}px`;
      son.hidden = false;
      rotular();
    };
    const pedirPrevia = (clip, e, demora) => {
      clearTimeout(espera);
      actual = clip;
      espera = setTimeout(abrir, demora, clip, e.clientX, e.clientY);
    };
    franja.addEventListener('pointerover', (e) => {
      if (e.pointerType === 'mouse' && e.target.matches('video')) pedirPrevia(e.target, e, 180);
    });
    franja.addEventListener('pointerout', (e) => { if (e.pointerType === 'mouse') cerrar(); });
    // en pantallas táctiles: un toque abre y otro cierra
    document.addEventListener('click', (e) => {
      if (e.target === son) return alternar();
      if (e.pointerType === 'mouse') {
        if (actual && e.target === actual) alternar();
        return;
      }
      const clip = e.target.closest('.franja video');
      if (clip && clip !== actual) pedirPrevia(clip, e, 0);
      else cerrar();
    });
    addEventListener('scroll', cerrar, { passive: true });
  }

  /* ---------- texto letra a letra ---------- */
  const parrafo = $('[data-letras]'), texto = parrafo?.textContent.trim();
  parrafo?.setAttribute('aria-label', texto);
  if (parrafo) parrafo.innerHTML = texto.split(' ').map((p) => `<span class="palabra" aria-hidden="true">${[...p].map((c) => `<i>${c}</i>`).join('')}</span>`).join(' ');
  const letras = parrafo ? $$('i', parrafo) : [];

  /* ---------- todo lo que depende del scroll ---------- */
  const marcos = zona ? $$('.marco', zona) : [];
  const limitar = (x) => Math.min(1, Math.max(0, x));
  let pendiente = false;
  const alMover = () => {
    pendiente = false;
    const alto = innerHeight;

    if (parrafo) {
      // empieza con el párrafo al 80% de la pantalla y termina al llegar al 20%,
      // o antes si la página se acaba (la sección es la última del inicio)
      const r = parrafo.getBoundingClientRect();
      const resto = document.documentElement.scrollHeight - alto - scrollY;
      const meta = Math.max(alto * 0.2 - r.height, r.top - resto);
      const avance = limitar((alto * 0.8 - r.top) / Math.max(1, alto * 0.8 - meta)) * 1.06;
      letras.forEach((l, i) => {
        const inicio = i / letras.length - 0.1, fin = i / letras.length + 0.05;
        l.style.opacity = calma.matches ? 1 : 0.2 + 0.8 * limitar((avance - inicio) / (fin - inicio));
      });
    }

    if (!zona) return;
    const z = zona.getBoundingClientRect();
    const total = limitar(-z.top / Math.max(1, z.height - alto));
    marcos.forEach((m, i) => {
      const meta = 1 - (marcos.length - 1 - i) * 0.03, desde = i / marcos.length;
      const escala = 1 + (meta - 1) * limitar((total - desde) / (1 - desde));
      m.firstElementChild.style.transform = calma.matches ? '' : `scale(${escala})`;
    });
  };
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(alMover); } };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  alMover();
})();
