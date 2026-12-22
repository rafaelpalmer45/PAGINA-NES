// Los seis efectos con nombre: carrusel guiado por scroll, split text, odómetro,
// botón magnético, imagen al pasar el cursor y "fly to cart".
(() => {
  const { $, $$, soles, porId, calma } = window.NES;
  const fino = matchMedia('(hover: hover) and (pointer: fine)');
  const limitar = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

  /* 3. odómetro: cada dígito es una columna 0-9 que se desliza */
  const odometro = (el, texto) => {
    const forma = texto.replace(/\d/g, '0');
    if (el.dataset.forma !== forma) {
      el.dataset.forma = forma;
      el.innerHTML = [...texto].map((c) => /\d/.test(c)
        ? `<span class="col" aria-hidden="true"><span>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<i>${n}</i>`).join('')}</span></span>`
        : `<span aria-hidden="true">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
      el.offsetWidth; // fija el punto de partida antes de animar
    }
    el.setAttribute('aria-label', texto);
    const digitos = texto.match(/\d/g) || [];
    $$('.col > span', el).forEach((col, i) => { col.style.transform = `translateY(${-digitos[i]}em)`; });
  };

  /* 1. carrusel guiado por scroll */
  const VITRINA = [
    ['u24', 'Pantalla All in One'], ['e804', 'Impresora 80 mm'], ['cash5b', 'Gaveta CASH 5B'],
    ['2d-ala', 'Lector 2D'], ['hq201', 'Impresora portátil'], ['combo80', 'Combo 80 mm'],
  ];
  const vitrina = $('.vitrina'), disco = $('[data-disco]'), nombre = $('[data-v-nombre]'),
    linea = $('[data-v-linea]'), precio = $('[data-v-precio]'), comprar = $('[data-v-comprar]'), ficha = $('[data-v-ficha]'), puntos = $('[data-v-puntos]');
  const platos = (disco ? VITRINA : []).map(([id]) => {
    const p = porId(id), b = document.createElement('button');
    b.className = 'plato-v';
    b.dataset.ficha = id;
    b.setAttribute('aria-label', `Ver ${p.nombre}`);
    b.innerHTML = `<img src="${p.imgs[0]}" alt="" draggable="false">`;
    disco.append(b);
    return b;
  });
  if (puntos) puntos.innerHTML = VITRINA.map(() => '<i></i>').join('');
  let actual = -1;
  const mostrar = (i) => {
    actual = i;
    const [id, corto] = VITRINA[i], p = porId(id);
    nombre.textContent = corto;
    linea.textContent = p.resumen;
    odometro(precio, soles(p.variantes[0].precio));
    comprar.dataset.agregar = id;
    ficha.dataset.ficha = id;
    platos.forEach((b, k) => { b.tabIndex = k === i ? 0 : -1; });
    $$('i', puntos).forEach((d, k) => d.classList.toggle('activo', k === i));
    if (!calma.matches) [nombre, linea].forEach((el) => el.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.23,1,.32,1)' }));
  };
  const girar = () => {
    if (!vitrina) return;
    const r = vitrina.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const avance = limitar(-r.top / Math.max(1, r.height - innerHeight)) * (VITRINA.length - 1);
    // cada equipo se queda quieto un momento antes de dar paso al siguiente
    const base = Math.floor(avance), t = limitar((avance - base - 0.2) / 0.6);
    const pos = calma.matches ? Math.round(avance) : base + t * t * (3 - 2 * t);
    const movil = innerWidth < 800, W = disco.clientWidth, H = disco.clientHeight;
    const radio = movil ? W * 0.78 : Math.min(W * 0.4, H * 0.62);
    const cx = movil ? W / 2 : W * 0.66 + radio, cy = movil ? H * 0.72 + radio : H / 2;
    const centro = movil ? -Math.PI / 2 : Math.PI;
    disco.style.setProperty('--cx', `${cx}px`);
    disco.style.setProperty('--cy', `${cy}px`);
    disco.style.setProperty('--r', `${radio}px`);
    platos.forEach((b, i) => {
      const d = i - pos, a = centro + d * (movil ? 0.62 : 0.72);
      const escala = 1 - Math.min(0.52, Math.abs(d) * 0.52);
      b.style.transform = `translate(${cx + Math.cos(a) * radio}px, ${cy + Math.sin(a) * radio}px) translate(-50%, -50%) scale(${escala})`;
      b.style.opacity = limitar(1.25 - Math.abs(d) * 0.75);
      b.style.visibility = Math.abs(d) > 1.6 ? 'hidden' : '';
    });
    const i = Math.round(pos);
    if (i !== actual) mostrar(i);
  };

  /* 2. split text: las letras suben desde una máscara */
  const partir = (el) => {
    const texto = el.textContent.trim();
    let n = 0;
    el.setAttribute('aria-label', texto);
    el.innerHTML = texto.split(' ').map((p) => `<span class="pal" aria-hidden="true">${[...p].map((c) => `<span class="let" style="--i:${n++}">${c}</span>`).join('')}</span>`).join(' ');
    el.classList.add('partido');
  };
  const titulos = $$('[data-partir]');
  if (!calma.matches) {
    titulos.forEach(partir);
    const vigia = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('visto'); vigia.unobserve(e.target); }
    }), { threshold: 0.2 });
    titulos.forEach((t) => vigia.observe(t));
  }

  /* 4. botón magnético */
  let iman = null;
  const soltar = () => { if (iman) { iman.style.translate = ''; iman = null; } };
  document.addEventListener('pointermove', (e) => {
    if (!fino.matches || calma.matches) return;
    const b = e.target.closest?.('.contacto, .fantasma');
    if (b !== iman) soltar();
    if (!b) return;
    iman = b;
    const r = b.getBoundingClientRect(), [dx, dy] = (b.style.translate || '0px 0px').split(' ').map(parseFloat);
    b.style.translate = `${(e.clientX - (r.left - (dx || 0) + r.width / 2)) * 0.22}px ${(e.clientY - (r.top - (dy || 0) + r.height / 2)) * 0.22}px`;
  }, { passive: true });
  document.addEventListener('pointerleave', soltar);

  /* 5. imagen al pasar el cursor por la lista */
  const vista = $('.vista'), foto = vista && $('img', vista), lista = $('[data-servicios]');
  const ocultar = () => vista?.classList.remove('activa');
  lista?.addEventListener('pointermove', (e) => {
    const fila = e.target.closest('[data-foto-fila]');
    if (!fila || !fino.matches) return ocultar();
    if (foto.getAttribute('src') !== fila.dataset.fotoFila) foto.src = fila.dataset.fotoFila;
    vista.style.transform = `translate(${Math.min(e.clientX + 28, innerWidth - 290)}px, ${e.clientY - 110}px)`;
    vista.classList.add('activa');
  });
  lista?.addEventListener('pointerleave', ocultar);
  addEventListener('scroll', ocultar, { passive: true });

  /* 6. fly to cart: la foto viaja en arco hasta el carrito */
  document.addEventListener('nes:agregado', (e) => {
    const { desde, src } = e.detail, bolsa = $('.bolsa');
    if (calma.matches || !desde) return;
    const a = desde.getBoundingClientRect(), b = bolsa.getBoundingClientRect();
    const copia = document.createElement('img');
    copia.src = src;
    copia.alt = '';
    copia.className = 'volando';
    copia.popover = 'manual'; // así vuela por encima de las ventanas abiertas
    const lado = Math.min(a.width, a.height, 180), x = a.left + (a.width - lado) / 2, y = a.top + (a.height - lado) / 2;
    Object.assign(copia.style, { left: `${x}px`, top: `${y}px`, width: `${lado}px`, height: `${lado}px` });
    document.body.append(copia);
    copia.showPopover();
    const dx = b.left + b.width / 2 - x - lado / 2, dy = b.top + b.height / 2 - y - lado / 2;
    copia.animate([
      { transform: 'none', opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 110}px) scale(.6)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.12)`, opacity: 0.5 },
    ], { duration: 650, easing: 'cubic-bezier(.77,0,.175,1)' }).finished.finally(() => {
      copia.remove();
      bolsa.animate([{ scale: '1' }, { scale: '1.18' }, { scale: '1' }], { duration: 250 });
    });
  });

  let pendiente = false;
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(() => { pendiente = false; girar(); }); } };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  girar();
})();
