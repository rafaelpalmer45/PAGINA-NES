// Sección Equipos: la rueda giratoria y el catálogo con filtros.
(() => {
  const { $, $$, soles, porId, calma, tarjeta, abrirFicha, pintarBandeja, categorias, productos } = window.NES;

  /* ---------- catálogo ---------- */
  const filtros = $('[data-filtros]'), catalogo = $('[data-catalogo]');
  const filtrar = (cat) => {
    catalogo.innerHTML = productos.filter((p) => cat === 'todos' || p.cat === cat).map(tarjeta).join('');
    $$('button', filtros).forEach((b) => b.setAttribute('aria-pressed', b.dataset.cat === cat));
    pintarBandeja();
  };
  filtros.innerHTML = [['todos', 'Todos'], ...categorias].map(([id, n]) => `<button class="boton boton-claro" data-cat="${id}">${n}</button>`).join('');
  filtros.addEventListener('click', (e) => { if (e.target.dataset.cat) filtrar(e.target.dataset.cat); });
  const pedida = location.hash.slice(1);
  filtrar(categorias.some(([id]) => id === pedida) ? pedida : 'todos');

  /* ---------- rueda ---------- */
  // Equipos que giran en la rueda: [id, nombre corto, escala, etiquetas]
  const RUEDA = [
    ['u24', 'Pantalla All in One', 1.12, ['23.8" táctil', 'Core i5', '8 GB RAM']],
    ['e804', 'Impresora 80 mm', 0.92, ['220 mm/s', 'Corte automático', 'USB']],
    ['cash5b', 'Gaveta CASH 5B', 1.05, ['5 billetes', '8 monedas', 'Electrónica']],
    ['2d-ala', 'Lector 2D', 0.95, ['Barras y QR', 'USB', 'Plug and play']],
    ['hq480b', 'Impresora de etiquetas', 1, ['Hasta 120 mm', 'USB + Bluetooth', 'Sticker']],
    ['hq201', 'Impresora portátil', 0.9, ['58 mm', 'Bluetooth', 'Ticket y sticker']],
    ['combo80', 'Combo 80 mm', 1.1, ['Impresora', 'Lector', 'Gaveta']],
  ];
  const N = RUEDA.length;

  const seccion = $('.rueda'), escenario = $('.escenario'), lienzo = $('canvas'), ctx = lienzo.getContext('2d');
  const pista = $('[data-pista]'), copia = $('.copia'), indice = $('.indice'), ayuda = $('[data-ayuda]');

  const adornos = [
    // rollo de papel
    '<svg viewBox="0 0 48 48"><ellipse cx="24" cy="13" rx="16" ry="8" fill="#fff"/><path d="M8 13v22c0 4.4 7.2 8 16 8s16-3.600 16-8V13" fill="#fff"/><ellipse cx="24" cy="13" rx="5" ry="2.500" fill="#fd8d00"/></svg>',
    // código de barras
    '<svg viewBox="0 0 48 48"><rect x="3" y="10" width="42" height="28" rx="6" fill="#fbcd0a"/><path d="M11 17v14M15 17v14M21 17v14M24 17v14M30 17v14M37 17v14"/></svg>',
    // moneda
    '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="19" fill="#fbcd0a"/><circle cx="24" cy="24" r="12"/><path d="M28 19c-6-3-11 3-4 5s2 8-5 5M24 14v3m0 14v3"/></svg>',
    // check verde
    '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="19" fill="#02a838"/><path d="M15 25l6 6 12-13" style="stroke:#fff;stroke-width:4"/></svg>',
  ];
  const sitios = [[-0.6, -0.3, -18, 0.17], [0.6, 0.22, 14, 0.15], [-0.52, 0.34, 8, 0.13], [0.55, -0.34, -10, 0.14]];

  const items = RUEDA.map(([id, corto, escala, chips], i) => {
    const p = porId(id);
    const el = document.createElement('button');
    el.className = 'equipo';
    el.setAttribute('aria-label', `Ver ${p.nombre}`);
    el.innerHTML = `<img src="${p.imgs[0]}" alt="" draggable="false"><span class="mira"></span>` +
      sitios.map((_, k) => `<span class="adorno">${adornos[(i + k) % 4]}</span>`).join('');
    pista.append(el);
    const resortes = sitios.map((_, k) => ({ s: 0, v: 0, giro: ((i * 7 + k * 5) % 9 - 4) / 4 }));
    return { p, corto, escala, chips, el, resortes, adornos: $$('.adorno', el) };
  });

  const puntos = $('[data-puntos]');
  puntos.innerHTML = items.map((it, i) => `<button data-ir="${i}" aria-label="${it.corto}"></button>`).join('');

  let W = 0, H = 0, R, CX, CY, RI, IW, DELTA, movil, arriba = 0, SEG = 1;
  let pos = 0, suave = 0, dibujado = null, activo = -1, tPrevio = 0, visible = true;

  const medir = () => {
    W = escenario.clientWidth; H = escenario.clientHeight; movil = W < 860;
    if (movil) { R = 1.5 * W; CX = 0.5 * W; CY = 0.5 * H + R; IW = 0.66 * W; RI = R - 0.21 * H; DELTA = 0.92 * W / RI; }
    else { R = 1.45 * W; CX = 0.63 * W; CY = 0.25 * H + R; IW = Math.min(0.3 * W, 0.62 * H); RI = R - 0.34 * H; DELTA = 0.4 * W / RI; }
    const d = Math.min(devicePixelRatio || 1, 2);
    lienzo.width = W * d; lienzo.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    SEG = 0.8 * H;
    seccion.style.height = `${H + (N - 1) * SEG}px`;
    arriba = seccion.getBoundingClientRect().top + scrollY - 72;
    indice.style.left = `${CX}px`;
    indice.style.top = `${Math.max(8, CY - R - 62)}px`;
    items.forEach((it) => {
      const w = IW * it.escala, h = IW * 0.72 * it.escala;
      it.w = w; it.h = h;
      Object.assign(it.el.style, { width: `${w}px`, height: `${h}px` });
      it.adornos.forEach((a, k) => { a.style.width = a.style.height = `${sitios[k][3] * IW}px`; });
    });
    dibujado = null;
    pos = posScroll();
  };
  const posScroll = () => Math.min(N - 1, Math.max(0, (scrollY - arriba) / SEG));

  const arco = (r, a0, a1) => { ctx.beginPath(); ctx.arc(CX, CY, r, a0, a1); };
  const marcas = (r0, r1, paso, rot, a0, a1) => {
    ctx.beginPath();
    for (let a = Math.ceil((a0 - rot) / paso) * paso + rot; a <= a1; a += paso) {
      const c = Math.cos(a), s = Math.sin(a);
      ctx.moveTo(CX + c * r0, CY + s * r0);
      ctx.lineTo(CX + c * r1, CY + s * r1);
    }
    ctx.stroke();
  };
  const grabado = (texto, r, rot, a0, a1) => {
    const paso = (ctx.measureText('0').width * 1.25) / r;
    for (let k = Math.ceil((a0 - rot) / paso); k * paso + rot <= a1; k++) {
      const a = k * paso + rot, l = texto[((k % texto.length) + texto.length) % texto.length];
      ctx.save();
      ctx.translate(CX + Math.cos(a) * r, CY + Math.sin(a) * r);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillText(l, 0, 0);
      ctx.restore();
    }
  };

  const dibujar = (rot) => {
    ctx.clearRect(0, 0, W, H);
    const medio = Math.asin(Math.min(1, Math.max(CX, W - CX) / (R - 100))) + 0.08;
    const a0 = -Math.PI / 2 - medio, a1 = -Math.PI / 2 + medio;
    const ancho = movil ? 58 : 84;
    ctx.fillStyle = '#fff'; arco(R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0189c7'; ctx.lineWidth = ancho; arco(R - ancho / 2, a0, a1); ctx.stroke();
    ctx.strokeStyle = '#0b0b0c'; ctx.lineWidth = 1.5;
    [R, R - ancho].forEach((r) => { arco(r, a0, a1); ctx.stroke(); });
    marcas(R - 1, R - 13, 7 / R, rot, a0, a1);                 // moleteado
    ctx.strokeStyle = 'rgba(255,255,255,.85)';
    marcas(R - ancho + 8, R - ancho + 18, Math.PI / 180, rot, a0, a1); // escala
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `400 ${movil ? 14 : 20}px Anton, sans-serif`;
    grabado('NES · EQUIPOS PUNTO DE VENTA · IMPRIME · COBRA · ESCANEA · ', R - ancho / 2 - 2, rot, a0, a1);
    // surcos del plato
    ctx.strokeStyle = 'rgba(11,11,12,.07)'; ctx.lineWidth = 1;
    for (let r = R - ancho - 14; r > R - ancho - 90; r -= 11) { arco(r, a0, a1); ctx.stroke(); }
  };

  const cambiar = (i) => {
    const primera = activo < 0;
    activo = i;
    const it = items[i];
    $$('button', puntos).forEach((b, k) => b.toggleAttribute('aria-current', k === i));
    items.forEach((x, k) => { x.el.classList.toggle('activo', k === i); x.el.tabIndex = k === i ? 0 : -1; });
    $('[data-barra]').style.transform = `scaleX(${(i + 1) / N})`;
    const poner = () => {
      const x = items[activo];
      $('[data-num]').textContent = String(activo + 1).padStart(2, '0');
      $('[data-tot]').textContent = String(N).padStart(2, '0');
      $('[data-titulo]').textContent = x.corto;
      $('[data-resumen]').textContent = x.p.resumen;
      $('[data-chips]').innerHTML = x.chips.map((c) => `<li>${c}</li>`).join('');
      $('[data-precio]').textContent = soles(x.p.variantes[0].precio);
      copia.classList.remove('cambiando');
    };
    clearTimeout(cambiar.t);
    if (primera || calma.matches) poner(); else { copia.classList.add('cambiando'); cambiar.t = setTimeout(poner, 260); }
    // el precio del indicador "se escanea" al cambiar
    const final = soles(it.p.variantes[0].precio), el = $('[data-precio-indice]');
    let n = 0;
    clearInterval(cambiar.s);
    if (calma.matches || primera) { el.textContent = final; return; }
    cambiar.s = setInterval(() => {
      el.textContent = ++n > 7 ? final : final.replace(/\d/g, () => Math.floor(Math.random() * 10));
      if (n > 7) clearInterval(cambiar.s);
    }, 40);
  };

  const cuadro = (t) => {
    requestAnimationFrame(cuadro);
    const dt = Math.min(0.05, (t - tPrevio) / 1000 || 0.016);
    tPrevio = t;
    if (!visible) return;
    const antes = suave;
    suave += (pos - suave) * (calma.matches ? 1 : 1 - Math.exp(-dt * 11));
    if (Math.abs(pos - suave) < 0.0005) suave = pos;
    const vel = (suave - antes) / dt;
    const rot = -suave * DELTA;
    if (rot !== dibujado) { dibujar(rot); dibujado = rot; }
    const cerca = Math.round(suave);
    if (cerca !== activo) cambiar(cerca);

    items.forEach((it, i) => {
      const d = i - suave, fuera = Math.abs(d) > 1.9;
      it.el.style.visibility = fuera ? 'hidden' : 'visible';
      if (fuera) return;
      const a = -Math.PI / 2 + d * DELTA;
      const x = CX + Math.cos(a) * RI - it.w / 2, y = CY + Math.sin(a) * RI - it.h / 2;
      it.el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${a + Math.PI / 2}rad)`;
      // el de la izquierda pasa bajo la tarjeta de texto: se atenúa más
      it.el.style.opacity = 1 - Math.min(d < 0 && !movil ? 0.9 : 0.55, Math.abs(d) * (d < 0 && !movil ? 0.9 : 0.55));
      const borroso = calma.matches ? 0 : Math.round(Math.min(6, Math.abs(vel) * 2) * 2) / 2;
      it.el.firstElementChild.style.filter = borroso ? `blur(${borroso}px)` : '';
      // los adornos llegan con un resorte cuando el equipo aterriza
      const meta = Math.max(0, 1 - Math.abs(d) * 1.15);
      it.resortes.forEach((r, k) => {
        if (calma.matches) r.s = meta;
        else {
          r.v += ((meta - r.s) * (90 - k * 12) - r.v * 13) * dt;
          r.s += r.v * dt;
        }
        const [ax, ay, giro] = sitios[k], abre = 1 + (1 - r.s) * 0.9;
        const vaiven = calma.matches ? 0 : Math.sin(t / 900 + k * 2) * 3;
        const el = it.adornos[k];
        el.style.opacity = Math.max(0, Math.min(1, r.s * 1.4));
        el.style.transform = `translate(-50%, -50%) translate(${ax * IW * abre}px, ${ay * IW * abre + vaiven}px) rotate(${giro + (1 - r.s) * 80 * r.giro}deg)`;
      });
    });
  };

  /* ---------- controles ---------- */
  let tween = 0, tSnap = 0, arrastre = null, arrastrado = false;
  const usado = () => ayuda.classList.add('oculta');
  const irA = (i) => {
    cancelAnimationFrame(tween);
    const desde = scrollY, hasta = arriba + Math.min(N - 1, Math.max(0, i)) * SEG;
    const inicio = performance.now(), dur = calma.matches ? 1 : 700;
    const paso = (t) => {
      const k = Math.min(1, Math.max(0, (t - inicio) / dur));
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      scrollTo({ top: desde + (hasta - desde) * e, behavior: 'instant' });
      tween = k < 1 ? requestAnimationFrame(paso) : 0;
    };
    tween = requestAnimationFrame(paso);
  };
  const enRueda = () => scrollY <= arriba + (N - 1) * SEG + 2;

  addEventListener('scroll', () => {
    visible = scrollY < arriba + seccion.offsetHeight;
    if (!arrastre) pos = posScroll();
    if (scrollY > arriba + 40) usado();
    clearTimeout(tSnap);
    tSnap = setTimeout(() => { if (!tween && !arrastre && enRueda()) irA(Math.round(posScroll())); }, 180);
  }, { passive: true });

  // una vuelta de rueda del mouse = un equipo
  let acumulado = 0, bloqueo = 0;
  escenario.addEventListener('wheel', (e) => {
    if (e.ctrlKey || !enRueda()) return;
    const dir = Math.sign(e.deltaY), i = Math.round(posScroll());
    if ((dir < 0 && i === 0) || (dir > 0 && i === N - 1)) return;
    e.preventDefault();
    if (performance.now() < bloqueo) return;
    acumulado += e.deltaY * (e.deltaMode ? 30 : 1);
    if (Math.abs(acumulado) > 24) { acumulado = 0; bloqueo = performance.now() + 620; usado(); irA(i + dir); }
  }, { passive: false });

  pista.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    cancelAnimationFrame(tween); tween = 0;
    arrastre = { x: e.clientX, inicio: posScroll(), ultimoX: e.clientX, t: e.timeStamp, v: 0 };
    arrastrado = false;
  });
  addEventListener('pointermove', (e) => {
    if (!arrastre) return;
    const dx = e.clientX - arrastre.x;
    if (Math.abs(dx) > 8) { arrastrado = true; pista.classList.add('arrastrando'); usado(); }
    const dt = e.timeStamp - arrastre.t;
    if (dt > 0) arrastre.v = -(e.clientX - arrastre.ultimoX) / (RI * DELTA) / (dt / 1000);
    arrastre.ultimoX = e.clientX; arrastre.t = e.timeStamp;
    if (arrastrado) pos = Math.min(N - 1, Math.max(0, arrastre.inicio - dx / (RI * DELTA)));
  });
  const soltar = () => {
    if (!arrastre) return;
    const v = arrastre.v;
    arrastre = null;
    pista.classList.remove('arrastrando');
    if (!arrastrado) return;
    const destino = Math.round(Math.min(N - 1, Math.max(0, pos + Math.max(-1.2, Math.min(1.2, v * 0.22)))));
    scrollTo({ top: arriba + pos * SEG, behavior: 'instant' });
    irA(destino);
  };
  addEventListener('pointerup', soltar);
  addEventListener('pointercancel', soltar);

  pista.addEventListener('click', (e) => {
    const el = e.target.closest('.equipo');
    if (!el || (arrastrado && e.detail)) return;
    const i = items.findIndex((x) => x.el === el);
    if (i === activo) abrirFicha(items[i].p.id); else irA(i);
  });
  puntos.addEventListener('click', (e) => { const b = e.target.closest('[data-ir]'); if (b) { usado(); irA(+b.dataset.ir); } });
  $('[data-ver]').addEventListener('click', () => abrirFicha(items[activo].p.id));
  addEventListener('keydown', (e) => {
    if (!enRueda() || document.querySelector('dialog[open]')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); irA(activo + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); irA(activo - 1); }
  });

  addEventListener('resize', medir);
  medir();
  suave = pos;
  document.fonts.ready.then(() => { medir(); requestAnimationFrame(cuadro); });
  // si llegan directo a una categoría, saltar al catálogo
  if (pedida) requestAnimationFrame(() => document.getElementById('catalogo').scrollIntoView({ behavior: 'instant' }));
})();
