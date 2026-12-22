// Pulso: cuatro objetos que la velocidad del cursor empuja y un resorte devuelve a casa.
(async () => {
  const seccion = document.querySelector('.pulso');
  if (!seccion) return;
  const escena = seccion.querySelector('.escena-p');
  const btnPausa = seccion.querySelector('[data-pulso-pausa]');
  const btnRepetir = seccion.querySelector('[data-pulso-repetir]');
  const reducido = matchMedia('(prefers-reduced-motion: reduce)');

  // diseño de referencia 1000 x 650: casa, casa en vertical, radio y huella (en radios)
  const objetos = [
    ['foto', [510, 340], [530, 330], 110, [3.1, 3.1]],
    ['ticket', [185, 310], [205, 230], 80, [1.8, 2.6]],
    ['moneda', [790, 210], [795, 210], 59, [2, 2]],
    ['codigo', [750, 465], [720, 495], 67, [2.4, 1.4]],
  ].map(([nombre, casa, vertical, radio, huella]) => ({
    el: escena.querySelector(`[data-obj="${nombre}"]`), casa, vertical, radio, huella,
    x: 0, y: 0, w: 0, h: 0, ox: 0, oy: 0, vx: 0, vy: 0,
  }));

  await Promise.all([...escena.querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
  await document.fonts.ready;

  const fin = new AbortController(), señal = { signal: fin.signal };
  const punteros = new Set();
  let cuadro = 0, antes = 0, previo = null, pausado = false, visible = false, elegido = 0;

  const activo = () => !pausado && !reducido.matches;
  const corre = () => activo() && visible && !document.hidden && !document.querySelector('dialog[open]');
  const soltar = () => {
    punteros.forEach((id) => { if (escena.hasPointerCapture(id)) escena.releasePointerCapture(id); });
    punteros.clear();
    previo = null;
  };
  const detener = () => { cancelAnimationFrame(cuadro); cuadro = 0; };
  const pintar = (o) => {
    o.el.style.transform = `translate3d(${o.ox}px, ${o.oy}px, 0)${o.el.dataset.obj === 'ticket' ? ' rotate(-12deg)' : ''}`;
  };

  const paso = (t) => {
    const dt = Math.min((t - antes) / 1000, 1 / 30);
    antes = t;
    let vivo = false;
    for (const o of objetos) {
      o.vx += (-120 * o.ox - 14 * o.vx) * dt;
      o.vy += (-120 * o.oy - 14 * o.vy) * dt;
      o.ox += o.vx * dt;
      o.oy += o.vy * dt;
      const lejos = Math.hypot(o.ox, o.oy);
      if (lejos > 96) {
        const k = (96 / lejos) * (1 - Number.EPSILON);
        o.ox *= k; o.oy *= k; o.vx *= k; o.vy *= k;
      }
      if (Math.hypot(o.ox, o.oy) > 0.1 || Math.hypot(o.vx, o.vy) > 0.1) vivo = true;
      pintar(o);
    }
    cuadro = vivo ? requestAnimationFrame(paso) : 0;
  };
  const despertar = () => {
    if (cuadro || !corre()) return;
    antes = performance.now();
    cuadro = requestAnimationFrame(paso);
  };

  const reiniciar = () => {
    detener();
    soltar();
    for (const o of objetos) { o.ox = o.oy = o.vx = o.vy = 0; pintar(o); }
  };
  const medir = () => {
    const W = escena.clientWidth, H = escena.clientHeight, vertical = H > W;
    const escala = Math.min(W / 1000, H / 650);
    for (const o of objetos) {
      const [cx, cy] = vertical ? o.vertical : o.casa;
      const r = o.radio * escala * (vertical ? 1.35 : 1);
      o.x = (cx * W) / 1000;
      o.y = (cy * H) / 650;
      o.w = o.huella[0] * r;
      o.h = o.huella[1] * r;
      Object.assign(o.el.style, { left: `${o.x - o.w / 2}px`, top: `${o.y - o.h / 2}px`, width: `${o.w}px`, height: `${o.h}px` });
      o.el.style.setProperty('--r', `${r}px`);
    }
    reiniciar();
  };

  // único punto por donde entra energía: cursor, dedo o teclado
  const impulsar = (px, py, vx, vy, delta) => {
    const rapidez = Math.hypot(vx, vy);
    if (!rapidez) return;
    for (const o of objetos) {
      const rx = o.x + o.ox - px, ry = o.y + o.oy - py, d = Math.hypot(rx, ry);
      if (!(d > 0 && d < 320)) continue;
      const masa = Math.sqrt(((o.w / 16) * (o.h / 16)) / (4.54125 * 1.51375));
      const fuerza = rapidez * (1 - d / 320) ** 2 * 2.4 * masa ** 0.6 * Math.min(delta, 1 / 30);
      const dx = 0.75 * (vx / rapidez) + 0.25 * (rx / d), dy = 0.75 * (vy / rapidez) + 0.25 * (ry / d);
      const largo = Math.hypot(dx, dy) || 1;
      o.vx += (dx / largo) * fuerza;
      o.vy += (dy / largo) * fuerza;
    }
    despertar();
  };

  const local = (e) => {
    const r = escena.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, t: e.timeStamp, id: e.pointerId };
  };
  escena.addEventListener('pointerdown', (e) => {
    escena.classList.remove('con-teclado');
    if (!corre()) return;
    previo = local(e);
    if (e.pointerType !== 'mouse') { escena.setPointerCapture(e.pointerId); punteros.add(e.pointerId); }
  }, señal);
  escena.addEventListener('pointermove', (e) => {
    if (!corre()) return;
    if (e.pointerType !== 'mouse' && !punteros.has(e.pointerId)) return;
    const p = local(e), a = previo;
    previo = p;
    if (!a || a.id !== p.id) return;
    const dt = (p.t - a.t) / 1000;
    if (!(dt > 0 && dt <= 0.2)) return;
    impulsar(p.x, p.y, (p.x - a.x) / dt, (p.y - a.y) / dt, dt);
  }, señal);
  const terminar = (e) => {
    if (escena.hasPointerCapture(e.pointerId)) escena.releasePointerCapture(e.pointerId);
    punteros.delete(e.pointerId);
    previo = null;
  };
  ['pointerup', 'pointercancel', 'lostpointercapture', 'pointerleave'].forEach((n) => escena.addEventListener(n, terminar, señal));

  const marcar = () => objetos.forEach((o, i) => o.el.classList.toggle('elegido-p', i === elegido));
  marcar();
  const EJES = { ArrowLeft: [-450, 0], ArrowRight: [450, 0], ArrowUp: [0, -450], ArrowDown: [0, 450] };
  escena.addEventListener('keydown', (e) => {
    if (!activo() || (e.key !== ' ' && !EJES[e.key])) return;
    e.preventDefault();
    escena.classList.add('con-teclado');
    if (e.key === ' ') { elegido = (elegido + 1) % objetos.length; marcar(); return; }
    const o = objetos[elegido];
    o.vx += EJES[e.key][0];
    o.vy += EJES[e.key][1];
    despertar();
  }, señal);

  const botones = () => {
    btnPausa.textContent = pausado ? 'Reanudar' : 'Pausar';
    btnPausa.disabled = btnRepetir.disabled = reducido.matches;
  };
  btnPausa.addEventListener('click', () => {
    pausado = !pausado;
    if (pausado) { detener(); soltar(); } else despertar();
    botones();
  }, señal);
  btnRepetir.addEventListener('click', reiniciar, señal);
  reducido.addEventListener('change', () => { reiniciar(); botones(); }, señal);

  // se suspende fuera de pantalla, en pestaña oculta o con una ventana abierta
  const revisar = () => { if (corre()) despertar(); else { detener(); soltar(); } };
  document.addEventListener('visibilitychange', revisar, señal);
  const enVista = new IntersectionObserver(([e]) => { visible = e.isIntersecting; revisar(); });
  enVista.observe(escena);
  const ventanas = new MutationObserver(revisar);
  ventanas.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  let ancho = 0, alto = 0;
  const tamaño = new ResizeObserver(() => {
    if (escena.clientWidth === ancho && escena.clientHeight === alto) return;
    ancho = escena.clientWidth;
    alto = escena.clientHeight;
    medir();
  });
  tamaño.observe(escena);
  medir();
  botones();
  escena.classList.add('lista');

  window.NES.pulso = {
    estado: () => ({ enMarcha: !!cuadro, punteros: punteros.size, objetos: objetos.map(({ ox, oy, vx, vy }) => ({ ox, oy, vx, vy })) }),
    destruir: () => {
      reiniciar();
      fin.abort();
      enVista.disconnect();
      ventanas.disconnect();
      tamaño.disconnect();
      escena.querySelectorAll('img').forEach((i) => i.remove());
    },
  };
})();
