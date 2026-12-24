// Los efectos con nombre: carrusel guiado por scroll, split text,
// botón magnético, imagen al pasar el cursor y "fly to cart".
(() => {
  const { $, $$, porId, calma } = window.NES;
  const fino = matchMedia('(hover: hover) and (pointer: fine)');
  const limitar = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

  /* 1. carrusel guiado por scroll */
  const VITRINA = [
    ['u24', 'Pantalla All in One', 'Computadora táctil de 23.8" Full HD para llevar caja, inventario y reportes en un solo equipo. Core i5, 8 GB de RAM, SSD de 256 GB y WiFi.'],
    ['230b', 'Impresora NES 230B', 'Ticketera térmica de 80 mm con corte automático que imprime a 230 mm/s. Se conecta por USB, Bluetooth o red LAN y abre la gaveta por su puerto RJ11.'],
    ['cash5b', 'Gaveta CASH 5B', 'Gaveta de dinero con 5 espacios para billetes y 8 para monedas. Se abre sola al imprimir y también con llave.'],
    ['2d-ala', 'Lector 2D', 'Lee códigos de barras y QR a una distancia de 5 a 30 cm. Se conecta por USB y funciona de inmediato en Windows y Android.'],
    ['combo80', 'Combo 80 mm', 'Impresora de 80 mm con corte automático, lector de códigos y gaveta, juntos para abrir caja el mismo día.'],
  ];
  const vitrina = $('.vitrina'), disco = $('[data-disco]'), nombre = $('[data-v-nombre]'),
    linea = $('[data-v-linea]'), ver = $('[data-v-ver]'), puntos = $('[data-v-puntos]');
  const platos = (disco ? VITRINA : []).map(([id]) => {
    const p = porId(id), b = document.createElement('a');
    b.className = 'plato-v';
    b.href = `equipos.html#${p.cat === 'insumos' ? 'stickers' : p.cat}`;
    b.draggable = false;
    b.setAttribute('aria-label', `Ver ${p.cat === 'impresoras' ? 'impresoras térmicas' : p.cat}`);
    b.innerHTML = `<img src="${p.imgs[0]}" alt="" draggable="false">`;
    disco.append(b);
    return b;
  });
  if (puntos) puntos.innerHTML = VITRINA.map(() => '<i></i>').join('');
  let actual = -1;
  const mostrar = (i) => {
    actual = i;
    const [id, corto, descripcion] = VITRINA[i];
    nombre.textContent = corto;
    linea.textContent = descripcion;
    // el botón lleva a la categoría del equipo que se está mostrando
    ver.href = platos[i].href;
    ver.textContent = platos[i].getAttribute('aria-label');
    platos.forEach((b, k) => { b.tabIndex = k === i ? 0 : -1; });
    $$('i', puntos).forEach((d, k) => d.classList.toggle('activo', k === i));
    if (!calma.matches) [nombre, linea].forEach((el) => el.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.23,1,.32,1)' }));
  };
  // se cambia de equipo solo con los botones (o deslizando con el dedo), no con el scroll
  let pos = 0;
  const girar = () => {
    if (!vitrina) return;
    const n = VITRINA.length;
    const movil = innerWidth < 800, W = disco.clientWidth, H = disco.clientHeight;
    // la rueda gira de lado: su centro queda debajo del equipo activo
    const radio = movil ? W * 0.86 : W * 0.36;
    const cx = movil ? W / 2 : W * 0.66, cy = H * (movil ? 0.72 : 0.5) + radio;
    const centro = -Math.PI / 2;
    disco.style.setProperty('--cx', `${cx}px`);
    disco.style.setProperty('--cy', `${cy}px`);
    disco.style.setProperty('--r', `${radio}px`);
    platos.forEach((b, i) => {
      // la rueda da la vuelta completa: cada equipo toma el lado más corto
      const d = ((i - pos + n + Math.floor(n / 2)) % n) - Math.floor(n / 2);
      const a = centro + d * (movil ? 0.64 : 0.66);
      const escala = 1 - Math.min(0.52, Math.abs(d) * 0.52);
      b.style.transform = `translate(${cx + Math.cos(a) * radio}px, ${cy + Math.sin(a) * radio}px) translate(-50%, -50%) scale(${escala})`;
      b.style.opacity = limitar(1.25 - Math.abs(d) * 0.75);
      b.style.visibility = Math.abs(d) > 1.6 ? 'hidden' : '';
    });
    if (pos !== actual) mostrar(pos);
  };
  const paso = (s) => { pos = (pos + s + VITRINA.length) % VITRINA.length; girar(); };
  if (vitrina && disco) {
    $$('[data-v-paso]').forEach((b) => b.addEventListener('click', () => paso(+b.dataset.vPaso)));
    let x0 = null;
    disco.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    disco.addEventListener('pointerup', (e) => {
      if (x0 !== null && Math.abs(e.clientX - x0) > 40) {
        paso(e.clientX < x0 ? 1 : -1);
        disco.addEventListener('click', (c) => c.preventDefault(), { once: true, capture: true });
      }
      x0 = null;
    });
  }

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
    const dx = b.left + b.width / 2 - x - lado / 2, dy = Math.max(b.top, 16) + b.height / 2 - y - lado / 2;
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
  addEventListener('resize', pedir);
  girar();
})();
