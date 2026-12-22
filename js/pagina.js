// Contenido y movimiento de la página: aparición, imán, franja de videos,
// texto letra a letra, lista de equipos y tarjetas apiladas del sistema.
(() => {
  const { $, $$, soles, productos, abrirCategoria } = window.NES;
  const calma = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 4. equipos ---------- */
  // [título, categorías que abre, descripción]
  const SERVICIOS = [
    ['Impresoras térmicas', ['impresoras', 'insumos'], 'Ticketeras de 58, 80 y 100 mm, portátiles o con corte automático, y sus rollos de papel térmico.'],
    ['Gavetas de dinero', ['gavetas'], 'Gavetas con apertura electrónica al imprimir, y portátiles con llave para ferias y puestos.'],
    ['Lectores de códigos', ['lectores'], 'Lectores 1D y 2D, con cable, inalámbricos, de mostrador o en anillo, para códigos de barras y QR.'],
    ['Pantallas', ['pantallas'], 'Computadora táctil All in One para llevar caja, inventario y reportes en un solo equipo.'],
    ['Combos', ['combos'], 'Impresora, lector y gaveta juntos, listos para abrir caja el mismo día.'],
  ];
  const lista = $('[data-servicios]');
  lista.innerHTML = SERVICIOS.map(([titulo, cats, desc], i) => {
    const minimo = Math.min(...productos.filter((p) => p.cat === cats[0]).map((p) => p.variantes[0].precio));
    const imagen = productos.find((p) => p.cat === cats[0]).imgs[0];
    return `<li class="aparece" style="--d:${i * 0.1}s"><button class="servicio" data-i="${i}" data-foto-fila="${imagen}">
      <span class="numero">${String(i + 1).padStart(2, '0')}</span>
      <span><b>${titulo}</b><span class="desc">${desc}</span></span>
      <span class="desde"><small>desde</small>${soles(minimo)}</span></button></li>`;
  }).join('');
  lista.addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]');
    if (b) abrirCategoria(SERVICIOS[b.dataset.i][0], SERVICIOS[b.dataset.i][1]);
  });

  /* ---------- 5. sistema ---------- */
  const PROYECTOS = [
    { rubro: 'Tiendas y supermercados', nombre: 'NES Corp Tiendas', linea: 'Códigos de barras, inventario por categorías, proveedores y ventas rápidas.', tono: '#0189C7',
      fotos: ['tienda-1', 'tienda-2'], captura: 'tiendas', alt: 'Pantalla de ventas con el catálogo de productos', caja: 'Caja 1', items: [['Gaseosa 500 ml', 3.5], ['Arroz 1 kg', 4.8], ['Aceite 1 L', 11.5], ['Pan de molde', 8.9], ['Leche', 4.2], ['Detergente', 9.9]] },
    { rubro: 'Restaurantes, bares y cafeterías', nombre: 'NES Corp Restaurantes', linea: 'Mesas, cocina, menú digital, comandas e inventario de ingredientes.', tono: '#02873A',
      fotos: ['rest-1', 'rest-2'], captura: 'restaurantes', alt: 'Pantalla de ventas con las mesas libres', caja: 'Mesa 4', items: [['Menú del día', 14], ['Lomo saltado', 26], ['Ceviche', 28], ['Chicha 1 L', 12], ['Café', 6], ['Postre', 9]] },
    { rubro: 'Emprendedores', nombre: 'NES GO', linea: 'Empieza con lo esencial y agrega módulos mientras tu negocio crece.', tono: '#B35F00',
      fotos: ['go-1', 'go-2'], caja: 'Mi negocio', items: [['Polo básico', 25], ['Gorra', 18], ['Mochila', 65], ['Taza', 15], ['Llavero', 6], ['Cuaderno', 9]] },
  ];
  const zona = $('[data-proyectos]');
  zona.innerHTML = PROYECTOS.map((p, i) => {
    const venta = p.items.slice(0, 3), total = venta.reduce((s, [, v]) => s + v, 0);
    return `<div class="marco"><article class="proyecto" style="--i:${i};--tono:${p.tono}">
      <div class="proyecto-cab"><span class="numero">${String(i + 1).padStart(2, '0')}</span>
        <div><small>${p.rubro}</small><h3>${p.nombre}</h3><p>${p.linea}</p></div>
        <button class="fantasma" data-asesor="${p.nombre}">Cotizar sistema</button></div>
      <div class="galeria">
        <div class="izq">${p.fotos.map((f) => `<img src="assets/foto/${f}.jpg" alt="" loading="lazy">`).join('')}</div>
        ${p.captura ? `<img class="captura" src="assets/sistema/${p.captura}.webp" alt="${p.alt}" width="700" height="464" loading="lazy">` : `<div class="pantalla" aria-label="Vista ilustrativa del sistema">
          <header>${p.nombre} <span>${p.caja}</span></header>
          <div class="teclas">${p.items.map(([n, v]) => `<span>${n}<b>${soles(v)}</b></span>`).join('')}</div>
          <div class="cuenta">${venta.map(([n, v]) => `<span><i>1 × ${n}</i><i>${soles(v)}</i></span>`).join('')}
            <span class="total"><i>Total</i><i>${soles(total)}</i></span><em>Emitir boleta electrónica</em></div>
        </div>`}
      </div></article></div>`;
  }).join('');

  /* ---------- FadeIn ---------- */
  const vigia = new IntersectionObserver((entradas) => entradas.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('visto'); vigia.unobserve(e.target); }
  }), { rootMargin: '50px' });
  $$('.aparece').forEach((el) => vigia.observe(el));

  /* ---------- imán del retrato ---------- */
  const iman = $('.iman');
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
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
  const clips = Array.from({ length: 21 }, (_, i) => String(i + 1).padStart(2, '0'));
  const filas = $$('.fila'), franja = $('.franja');
  [clips.slice(0, 11), clips.slice(11)].forEach((grupo, i) => {
    filas[i].innerHTML = [...grupo, ...grupo, ...grupo]
      .map((n) => `<video src="assets/video/${n}.mp4" poster="assets/video/${n}.jpg" muted loop playsinline preload="none" aria-hidden="true"></video>`).join('');
  });
  // solo se reproducen los que se ven
  const cine = new IntersectionObserver((entradas) => entradas.forEach((e) => {
    if (e.isIntersecting && !calma.matches) e.target.play().catch(() => {});
    else e.target.pause();
  }), { rootMargin: '100px' });
  $$('video', franja).forEach((v) => cine.observe(v));

  /* ---------- texto letra a letra ---------- */
  const parrafo = $('[data-letras]'), texto = parrafo.textContent.trim();
  parrafo.setAttribute('aria-label', texto);
  parrafo.innerHTML = texto.split(' ').map((p) => `<span class="palabra" aria-hidden="true">${[...p].map((c) => `<i>${c}</i>`).join('')}</span>`).join(' ');
  const letras = $$('i', parrafo);

  /* ---------- todo lo que depende del scroll ---------- */
  const marcos = $$('.marco', zona);
  const limitar = (x) => Math.min(1, Math.max(0, x));
  let pendiente = false;
  // se mide una vez por cambio de tamaño, no en cada cuadro
  let tercios = [];
  const medir = () => { tercios = filas.map((f) => f.scrollWidth / 3); };
  medir();
  const alMover = () => {
    pendiente = false;
    const alto = innerHeight;

    const desplazo = calma.matches ? 0 : (scrollY - (franja.getBoundingClientRect().top + scrollY) + alto) * 0.3;
    filas[0].style.transform = `translate3d(${desplazo - 200 - tercios[0]}px, 0, 0)`;
    filas[1].style.transform = `translate3d(${-(desplazo - 200) - tercios[1]}px, 0, 0)`;

    // offset ['start 0.8', 'end 0.2']
    const r = parrafo.getBoundingClientRect();
    const avance = limitar((alto * 0.8 - r.top) / (r.height + alto * 0.6));
    letras.forEach((l, i) => {
      const inicio = i / letras.length - 0.1, fin = i / letras.length + 0.05;
      l.style.opacity = calma.matches ? 1 : 0.2 + 0.8 * limitar((avance - inicio) / (fin - inicio));
    });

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
  addEventListener('resize', () => { medir(); pedir(); });
  alMover();
})();
