// Tres tarjetas del sistema: dibujos en canvas y entrada desde el centro hacia afuera.
(() => {
  const raiz = document.querySelector('.trip');
  if (!raiz) return;

  /* ---------- canvas ---------- */
  const preparar = (lienzo) => {
    const w = lienzo.clientWidth, h = lienzo.clientHeight, dpr = window.devicePixelRatio || 1;
    lienzo.width = Math.round(w * dpr);
    lienzo.height = Math.round(h * dpr);
    const c = lienzo.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { c, w, h };
  };

  const DESTELLOS = Object.freeze([{ x: 0.01, y: 0.01, size: 0.5 }, { x: 0.28, y: 0.26, size: 0.72 }]);
  const ESTRELLA = Object.freeze([[0.5, 0.06], [0.59, 0.41], [0.94, 0.5], [0.59, 0.59], [0.5, 0.94], [0.41, 0.59], [0.06, 0.5], [0.41, 0.41]]);
  const redondeado = (c, puntos, r) => {
    const n = puntos.length;
    const hacia = (a, b) => [a[0] + ((b[0] - a[0]) * r) / 2, a[1] + ((b[1] - a[1]) * r) / 2];
    c.beginPath();
    c.moveTo(...hacia(puntos[0], puntos[1]));
    for (let i = 1; i <= n; i++) {
      const p = puntos[i % n];
      c.lineTo(...hacia(p, puntos[(i - 1) % n]));
      c.quadraticCurveTo(p[0], p[1], ...hacia(p, puntos[(i + 1) % n]));
    }
    c.closePath();
  };
  const destellos = (lienzo) => {
    const { c, w, h } = preparar(lienzo);
    for (const d of DESTELLOS) {
      const s = Math.min(w, h) * d.size;
      redondeado(c, ESTRELLA.map(([x, y]) => [d.x * w + x * s, d.y * h + y * s]), 0.34);
      Object.assign(c, { fillStyle: 'rgba(207,234,251,.55)', strokeStyle: '#fff', lineWidth: Math.max(1.1, s * 0.15), lineCap: 'round', lineJoin: 'round', shadowColor: 'rgba(255,255,255,.78)', shadowBlur: s * 0.06 });
      c.fill();
      c.stroke();
      c.shadowBlur = 0;
    }
  };

  const BANDAS = [
    { o: [0.08, 0.26], d: [0.29, 0.32], color: 'rgba(150,210,245,.60)' },
    { o: [0.23, 0.42], d: [0.3, 0.335], color: 'rgba(80,180,232,.70)' },
    { o: [0.5, 0.75], d: [0.32, 0.355], color: 'rgba(52,166,226,.82)' },
    { o: [0.69, 0.98], d: [0.33, 0.365], color: 'rgba(138,204,242,.54)' },
    { o: [0.39, 0.51], d: [0.31, 0.345], color: 'rgba(1,137,199,.96)' },
  ];
  const HILOS = [[0.05, 0.3, 0.68], [0.2, 0.315, 0.6], [0.62, 0.342, 0.84], [0.82, 0.352, 0.74], [0.97, 0.36, 0.64]];
  const SALIDA = 0.38, LLEGADA = 0.74;
  const flujo = (lienzo) => {
    const { c, w, h } = preparar(lienzo);
    for (const b of BANDAS) {
      c.beginPath();
      c.moveTo(0, h * b.o[0]);
      c.bezierCurveTo(w * SALIDA, h * b.o[0], w * LLEGADA, h * b.d[0], w, h * b.d[0]);
      c.lineTo(w, h * b.d[1]);
      c.bezierCurveTo(w * LLEGADA, h * b.d[1], w * SALIDA, h * b.o[1], 0, h * b.o[1]);
      c.closePath();
      c.fillStyle = b.color;
      c.fill();
    }
    for (const [o, d, alfa] of HILOS) {
      c.beginPath();
      c.moveTo(0, h * o);
      c.bezierCurveTo(w * SALIDA, h * o, w * LLEGADA, h * d, w, h * d);
      c.lineWidth = Math.max(0.72, w * 0.00135);
      c.strokeStyle = `rgba(255,255,255,${alfa})`;
      c.stroke();
    }
  };

  const dibujo = new Map([[raiz.querySelector('[data-sparkle-icon]'), destellos], [raiz.querySelector('[data-flow-chart]'), flujo]]);
  const medidas = new ResizeObserver((es) => es.forEach((e) => dibujo.get(e.target)(e.target)));
  dibujo.forEach((_, lienzo) => medidas.observe(lienzo));

  /* ---------- entrada ---------- */
  const mostrar = () => {
    clearTimeout(window.__entranceFallback);
    raiz.classList.remove('entrance-pending', 'entrance-active');
  };

  const entrar = () => {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const animaciones = [];
      try {
        const tarjetas = [...raiz.querySelectorAll('.card')];
        const cajas = tarjetas.map((t) => t.getBoundingClientRect());
        const visibles = tarjetas.map((t, i) => ({ t, i, r: cajas[i] })).filter(({ r }) => r.bottom > 0 && r.top < innerHeight);
        const arriba = Math.min(...visibles.map(({ r }) => r.top));
        const fila = visibles.every(({ r }) => r.top - arriba <= Math.max(4, r.height * 0.04));
        const centro = (r) => r.left + r.width / 2 - innerWidth / 2;
        const orden = [...visibles].sort(fila
          ? (a, b) => (b.i === 1) - (a.i === 1) || Math.abs(centro(a.r)) - Math.abs(centro(b.r))
          : (a, b) => a.r.top - b.r.top || a.r.left - b.r.left);
        const chico = innerWidth <= 512, subida = chico ? 11 : 16;
        const colocar = 'cubic-bezier(.16,1,.3,1)', barrer = 'cubic-bezier(.24,.86,.28,1)';
        const animar = (el, cuadros, duration, delay, easing) => animaciones.push(el.animate(cuadros, { duration, delay, easing, fill: 'both' }));

        orden.forEach(({ t, i, r }, n) => {
          const principal = fila && i === 1;
          const espera = fila ? (principal ? 60 : 245 + (n - 1) * 85) : 70 + n * 115;
          const deriva = fila && !principal ? -Math.sign(centro(r)) * Math.min(r.width * 0.018, 7) : 0;
          const q = (s) => t.querySelector(s);
          animar(t, [{ opacity: 0, transform: `translate3d(${deriva}px, ${subida}px, 0) scale(.985)` }, { opacity: 1, transform: 'none' }], chico ? 780 : principal ? 960 : 900, espera, colocar);
          animar(q('.panel'), [{ opacity: 0, transform: 'scale(.994)', clipPath: `inset(0 0 ${chico ? 26 : 34}% 0)` }, { opacity: 1, transform: 'none', clipPath: 'inset(0 0 0 0)' }], chico ? 620 : 720, espera + 200, barrer);
          animar(q('.card-copy'), [{ opacity: 0, transform: `translate3d(0, ${chico ? 8 : 11}px, 0)` }, { opacity: 1, transform: 'none' }], chico ? 540 : 620, espera + 330, colocar);
          const destapar = [{ opacity: 0, clipPath: 'inset(-30% 0 100% 0)' }, { opacity: 1, clipPath: 'inset(-30% 0 -30% 0)' }];
          animar(q('h2'), destapar, chico ? 470 : 540, espera + 350, barrer);
          animar(q('.card-copy p'), destapar, chico ? 430 : 490, espera + 450, barrer);
          animar(q('.corner-icon'), [{ opacity: 0, transform: 'scale(.88)' }, { opacity: 1, transform: 'none' }], chico ? 340 : 400, espera + 540, colocar);
        });

        // las tarjetas que quedan fuera de pantalla se muestran sin animar
        raiz.classList.add('entrance-active');
        raiz.classList.remove('entrance-pending');
        Promise.all(animaciones.map((a) => a.finished)).then(() => {
          animaciones.forEach((a) => a.cancel());
          mostrar();
        }, mostrar);
      } catch {
        animaciones.forEach((a) => a.cancel());
        mostrar();
      }
    }));
  };

  if (!raiz.classList.contains('entrance-pending') || window.__entranceStarted) return;
  // empieza cuando la sección se ve (al cargar, si ya está a la vista)
  const vista = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    vista.disconnect();
    clearTimeout(window.__entranceFallback);
    window.__entranceStarted = true;
    entrar();
  });
  vista.observe(raiz.querySelector('.cards'));
})();
