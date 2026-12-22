// Página de Equipos: tarjetas en tríptico. Sin categoría se ven todas; el submenú filtra (equipos.html#impresoras).
(() => {
  const { $, $$, soles, productos, pintarBandeja } = window.NES;
  const CATEGORIAS = {
    impresoras: ['Impresoras térmicas', ['impresoras', 'insumos']],
    pantallas: ['Pantallas All in One', ['pantallas']],
    lectores: ['Lector de códigos', ['lectores']],
    gavetas: ['Gavetas de dinero', ['gavetas']],
    combos: ['Combos', ['combos']],
  };
  const menu = $('.submenu'), vista = $('#vista-cat');
  const calma = matchMedia('(prefers-reduced-motion: reduce)');
  const BARRAS = [20, 33, 48, 56, 51, 47, 39, 31, 53, 55, 60, 56, 100, 92, 76, 67, 62, 65, 59, 70, 74, 87, 83, 77];

  const datos = (p) => Object.entries(p.specs).filter(([, x]) => x.length <= 20);
  const garantia = (p) => (p.cat === 'insumos' ? '3 meses' : '1 año');
  const foto = (p) => `<div class="foto"><img src="${p.imgs[0]}" alt="${p.nombre}" loading="lazy"></div>`;

  // tres paneles que se turnan: línea de tiempo, asistente y decisión
  const PANELES = [
    (p) => {
      const tres = datos(p).slice(0, 3).map(([, x]) => x);
      return `<div class="panel p-barras">
        <div class="linea-t">${tres.map((x) => `<span>${x}</span>`).join('<i></i>')}</div>
        <div class="barras" aria-hidden="true">${BARRAS.map((h, i) => `<i${i === 12 ? ' class="activa"' : ''} style="--h:${h}%"></i>`).join('')}</div>
        ${foto(p)}
        <span class="valor">${soles(p.variantes[0].precio)}</span>
        <div class="eje" aria-hidden="true"><span>VENDE</span><span>IMPRIME</span><span>COBRA</span><span>FACTURA</span></div>
      </div>`;
    },
    (p) => `<div class="panel p-asistente">
        <div class="cabeza"><span class="insignia"><i class="chispa"></i></span><span>NES</span></div>
        <p class="pregunta">¿Lo sumamos a tu caja?</p>
        <div class="recuadro">${foto(p)}</div>
        <button class="sumar" data-agregar="${p.id}"><span>Agregar · ${soles(p.variantes[0].precio)}</span><canvas class="destellos" aria-hidden="true"></canvas></button>
        <i class="puntero" aria-hidden="true"></i>
      </div>`,
    (p) => {
      const [a, b, c] = datos(p);
      const etiqueta = (d, clase) => (d ? `<span class="marca-d ${clase}">${d[0]}: ${d[1]}</span>` : '');
      return `<div class="panel p-decision">
        <div class="medida"><span>Precio</span><div><strong>${soles(p.variantes[0].precio)}</strong><em>Garantía ${garantia(p)}</em></div></div>
        <canvas class="flujo" aria-hidden="true"></canvas>
        ${foto(p)}
        ${etiqueta(a, 'una')}${etiqueta(b, 'dos')}${etiqueta(c, 'tres')}
      </div>`;
    },
  ];
  const ICONOS = ['chispa', 'ramas', 'rayo'];

  const tarjeta = (p, i) => `<article class="producto tri">
    <div class="cuerpo-t">
      ${PANELES[i % 3](p)}
      <div class="texto-t">
        <h3>${p.nombre}</h3>
        <p>${p.resumen}</p>
        <label class="comparar-t"><input type="checkbox" data-comparar="${p.id}"> Comparar</label>
        <button class="esquina" data-ficha="${p.id}" aria-label="Ver detalle de ${p.nombre}"><i class="${ICONOS[i % 3]}"></i></button>
      </div>
    </div>
  </article>`;

  /* ---------- lienzos ---------- */
  const lienzo = (c) => {
    const d = Math.min(devicePixelRatio || 1, 2), x = c.getContext('2d');
    c.width = Math.round(c.clientWidth * d);
    c.height = Math.round(c.clientHeight * d);
    x.setTransform(d, 0, 0, d, 0, 0);
    return [x, c.clientWidth, c.clientHeight];
  };
  const ESTRELLA = [[.5, .06], [.59, .41], [.94, .5], [.59, .59], [.5, .94], [.41, .59], [.06, .5], [.41, .41]];
  const destellos = (c) => {
    const [x, w, h] = lienzo(c);
    for (const s of [{ x: .01, y: .01, t: .5 }, { x: .28, y: .26, t: .72 }]) {
      const t = Math.min(w, h) * s.t;
      const pts = ESTRELLA.map(([a, b]) => [s.x * w + a * t, s.y * h + b * t]);
      const entre = (p, q) => [p[0] + (q[0] - p[0]) * .34, p[1] + (q[1] - p[1]) * .34];
      const n = pts.length, en = (k) => pts[(k + n) % n];
      x.beginPath();
      x.moveTo(...entre(en(0), en(1)));
      for (let k = 1; k <= n; k++) {
        x.lineTo(...entre(en(k), en(k - 1)));
        x.quadraticCurveTo(...en(k), ...entre(en(k), en(k + 1)));
      }
      x.closePath();
      x.fillStyle = 'rgba(206,235,252,.55)';
      x.strokeStyle = '#fff';
      x.lineWidth = Math.max(1.1, t * .15);
      x.lineCap = x.lineJoin = 'round';
      x.shadowColor = 'rgba(255,255,255,.78)';
      x.shadowBlur = t * .06;
      x.fill();
      x.stroke();
      x.shadowColor = 'transparent';
    }
  };
  const CINTAS = [
    [.08, .26, .29, .32, 'rgba(160,215,246,.60)'], [.23, .42, .30, .335, 'rgba(94,190,240,.70)'],
    [.50, .75, .32, .355, 'rgba(34,166,228,.82)'], [.69, .98, .33, .365, 'rgba(150,205,240,.54)'],
    [.39, .51, .31, .345, 'rgba(1,110,175,.96)'],
  ];
  const HILOS = [[.05, .30, .68], [.20, .315, .6], [.62, .342, .84], [.82, .352, .74], [.97, .36, .64]];
  const flujo = (c) => {
    const [x, w, h] = lienzo(c);
    const curva = (y0, y1) => x.bezierCurveTo(w * .38, h * y0, w * .74, h * y1, w, h * y1);
    for (const [a, b, ta, tb, color] of CINTAS) {
      x.beginPath();
      x.moveTo(0, h * a);
      curva(a, ta);
      x.lineTo(w, h * tb);
      x.bezierCurveTo(w * .74, h * tb, w * .38, h * b, 0, h * b);
      x.closePath();
      x.fillStyle = color;
      x.fill();
    }
    x.lineWidth = Math.max(.72, w * .00135);
    for (const [a, b, alfa] of HILOS) {
      x.beginPath();
      x.moveTo(0, h * a);
      curva(a, b);
      x.strokeStyle = `rgba(255,255,255,${alfa})`;
      x.stroke();
    }
  };
  const medidor = new ResizeObserver((es) => es.forEach(({ target: c }) => (c.classList.contains('flujo') ? flujo : destellos)(c)));

  /* ---------- entrada: primero la del centro, luego las vecinas ---------- */
  const PONER = 'cubic-bezier(.16,1,.3,1)', BARRIDO = 'cubic-bezier(.24,.86,.28,1)';
  const entrar = (tarjetas) => {
    const compacto = innerWidth <= 512, sube = compacto ? 11 : 16;
    const cajas = tarjetas.map((el) => ({ el, r: el.getBoundingClientRect() })).sort((a, b) => a.r.top - b.r.top || a.r.left - b.r.left);
    const unaFila = cajas.length > 1 && cajas.every((c) => Math.abs(c.r.top - cajas[0].r.top) <= Math.max(4, c.r.height * .04));
    const lejos = (r) => r.left + r.width / 2 - innerWidth / 2;
    if (unaFila) cajas.sort((a, b) => Math.abs(lejos(a.r)) - Math.abs(lejos(b.r)));
    cajas.forEach(({ el, r }, orden) => {
      el.classList.remove('pendiente');
      const principal = unaFila && orden === 0;
      const espera = unaFila ? (principal ? 60 : 245 + (orden - 1) * 85) : 70 + Math.min(orden, 5) * 115;
      const deriva = unaFila && !principal ? -Math.sign(lejos(r)) * Math.min(innerWidth * .018, 7) : 0;
      const mover = (sel, cuadros, duration, delay, easing) => $(sel, el)?.animate(cuadros, { duration, delay, easing, fill: 'backwards' });
      el.animate([{ opacity: 0, transform: `translate3d(${deriva}px, ${sube}px, 0) scale(.985)` }, { opacity: 1, transform: 'none' }],
        { duration: compacto ? 780 : principal ? 960 : 900, delay: espera, easing: PONER, fill: 'backwards' });
      mover('.panel', [{ opacity: 0, transform: 'scale(.994)', clipPath: `inset(0 0 ${compacto ? 26 : 34}% 0)` }, { opacity: 1, transform: 'none', clipPath: 'inset(0 0 0 0)' }], compacto ? 620 : 720, espera + 200, BARRIDO);
      mover('.texto-t', [{ opacity: 0, transform: `translate3d(0, ${compacto ? 8 : 11}px, 0)` }, { opacity: 1, transform: 'none' }], compacto ? 540 : 620, espera + 330, PONER);
      const destapar = [{ opacity: 0, clipPath: 'inset(-30% 0 100% 0)' }, { opacity: 1, clipPath: 'inset(-30% 0 -30% 0)' }];
      mover('.texto-t h3', destapar, compacto ? 470 : 540, espera + 350, BARRIDO);
      mover('.texto-t p', destapar, compacto ? 430 : 490, espera + 450, BARRIDO);
      mover('.esquina', [{ opacity: 0, transform: 'scale(.88)' }, { opacity: 1, transform: 'none' }], compacto ? 340 : 400, espera + 540, PONER);
    });
  };
  const mirador = new IntersectionObserver((es) => {
    const nuevas = es.filter((e) => e.isIntersecting).map((e) => e.target);
    if (!nuevas.length) return;
    nuevas.forEach((el) => mirador.unobserve(el));
    entrar(nuevas);
  }, { rootMargin: '0px 0px -8% 0px' });

  const mostrar = () => {
    const clave = location.hash.slice(1);
    const elegida = Object.hasOwn(CATEGORIAS, clave) ? clave : null;
    $$('a', menu).forEach((a) => {
      if (a.hash === `#${elegida}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    menu.classList.toggle('fijo', !!elegida);
    medidor.disconnect();
    mirador.disconnect();
    const grupos = Object.entries(CATEGORIAS).filter(([k]) => !elegida || k === elegida);
    vista.innerHTML = `<h1 class="solo-lector">${elegida ? CATEGORIAS[elegida][0] : 'Equipos'}</h1>
      ${grupos.map(([, [titulo, cats]]) => `<section class="grupo"><h2>${titulo}</h2>
        <div class="trio">${productos.filter((p) => cats.includes(p.cat)).map(tarjeta).join('')}</div></section>`).join('')}
      <div class="bandeja" hidden></div>`;
    $$('.tri', vista).forEach((el) => {
      if (!calma.matches && el.animate) { el.classList.add('pendiente'); mirador.observe(el); }
    });
    $$('canvas', vista).forEach((c) => medidor.observe(c));
    $('.submenu a[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    pintarBandeja();
  };

  // tocar la tarjeta abre su detalle
  vista.addEventListener('click', (e) => {
    if (e.target.closest('button, a, label, input, .bandeja')) return;
    const t = e.target.closest('.tri');
    if (t) $('.esquina', t).click();
  });
  addEventListener('hashchange', () => { scrollTo({ top: 0, behavior: 'instant' }); mostrar(); });
  mostrar();
})();
