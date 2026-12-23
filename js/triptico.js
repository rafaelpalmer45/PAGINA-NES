// Tarjetas de planes: entrada desde el centro hacia afuera.
(() => {
  const raiz = document.querySelector('.trip');
  if (!raiz) return;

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
          if (q('.corner-icon')) animar(q('.corner-icon'), [{ opacity: 0, transform: 'scale(.88)' }, { opacity: 1, transform: 'none' }], chico ? 340 : 400, espera + 540, colocar);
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
