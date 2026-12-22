// Anillo de lente: los equipos de una categoría viajan sobre un aro visto desde arriba.
// Uso: const destruir = NES.montarAnillo(contenedor, tituloCategoria, listaDeProductos)
(() => {
  const TAU = Math.PI / 180;
  const limitar = (x, a, b) => Math.min(b, Math.max(a, x));
  const GRABADO = 'NES · EQUIPOS DE PUNTO DE VENTA · IMPRIME · COBRA · FACTURA · ';
  const ESCALA = '58 mm · 80 mm · 100 mm · 203 dpi · USB · Bluetooth · RJ11 · 1D · 2D · QR · ';
  // complementos que acompañan a cada categoría: son productos reales del catálogo
  const COMPLEMENTOS = {
    impresoras: ['rollo58', '2d-ala', 'cash5b', '2d-ina'],
    pantallas: ['e804', '2d-ala', 'cash5b', 'rollo58'],
    lectores: ['e804', 'cash4b', 'rollo58', 'u24'],
    gavetas: ['e804', 'rollo58', '2d-ina', 'u24'],
    combos: ['rollo58', '2d-ala', 'anillo', 'u24'],
  };
  // [x, y, giro, tamaño] en fracciones del ancho del equipo
  const SITIOS = [[-.64, -.14, -22, .2], [.66, .2, 0, .2], [-.52, .44, 24, .2], [.6, -.4, 0, .22]];

  // cajón de detalle, uno para toda la página
  let cajon, luz;
  const crearCajon = () => {
    if (cajon) return;
    document.body.insertAdjacentHTML('beforeend', `
      <dialog class="cajon-a" aria-label="Detalle del equipo"></dialog>
      <dialog class="luz" aria-label="Foto ampliada"><button data-cerrar-luz aria-label="Cerrar"><figure><img alt=""><figcaption></figcaption></figure></button></dialog>`);
    cajon = document.querySelector('.cajon-a');
    luz = document.querySelector('.luz');
    luz.addEventListener('click', () => luz.close());
    cajon.addEventListener('click', (e) => { if (e.target === cajon && e.offsetX < 0) cajon.close(); });
  };

  const abrirCajon = (p, indice, total, categoria) => {
    const { $, $$, soles, agregar, calma } = window.NES;
    crearCajon();
    let v = p.variantes[0], precio = v.precio, cuadro = 0;
    const garantia = p.cat === 'insumos' ? '3 meses' : '1 año';
    cajon.innerHTML = `
      <button class="cerrar-a" data-cerrar aria-label="Cerrar">✕</button>
      <div class="cuerpo-a">
        <p class="etiqueta">${String(indice + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')} · ${categoria}</p>
        <div class="plato plato-a"><img src="${p.imgs[0]}" alt="${p.nombre}"></div>
        <h2>${p.nombre}</h2><p>${p.resumen}</p>
        <h3>Especificaciones</h3>
        <dl>${Object.entries(p.specs).map(([k, x]) => `<div><dt>${k}</dt><dd>${x}</dd></div>`).join('')}</dl>
        ${p.variantes.length > 1 ? `<h3>Elige</h3><div class="opciones">${p.variantes.map((o, i) => `<label><input type="radio" name="va" value="${o.vid}"${i ? '' : ' checked'}><span>${o.nombre}<b>${soles(o.precio)}</b></span></label>`).join('')}</div>` : ''}
        <p class="garantia-a">Garantía de ${garantia}. <button data-garantia>Ver condiciones</button></p>
        <h3>Fotos</h3>
        <div class="copias">${p.imgs.map((s, i) => `<button data-copia="${s}" aria-label="Ampliar foto ${i + 1}"><img src="${s}" alt="" loading="lazy"></button>`).join('')}</div>
        <button class="fantasma" data-asesor="${p.nombre}">Consultar con un asesor</button>
      </div>
      <div class="pie-a"><button class="contacto" data-sumar>Agregar al carrito · <span>${soles(precio)}</span></button></div>`;

    const cifra = $('[data-sumar] span', cajon), plato = $('.plato-a', cajon), foto = $('img', plato);
    cajon.onchange = (e) => {
      v = p.variantes.find((o) => o.vid === +e.target.value);
      const desde = precio, t0 = performance.now();
      cancelAnimationFrame(cuadro);
      const contar = (t) => {
        const k = calma.matches ? 1 : limitar((t - t0) / 450, 0, 1);
        precio = desde + (v.precio - desde) * (1 - (1 - k) ** 3);
        cifra.textContent = soles(precio);
        if (k < 1) cuadro = requestAnimationFrame(contar);
      };
      contar(t0);
    };
    plato.onpointermove = (e) => {
      if (calma.matches || e.pointerType !== 'mouse') return;
      const r = plato.getBoundingClientRect();
      foto.style.transform = `rotateY(${((e.clientX - r.left) / r.width - .5) * 24}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 20}deg)`;
    };
    plato.onpointerleave = () => { foto.style.transform = ''; };
    $$('[data-copia]', cajon).forEach((b) => {
      b.onclick = () => {
        $('img', luz).src = b.dataset.copia;
        $('figcaption', luz).textContent = p.nombre;
        luz.showModal();
      };
    });
    const sumar = $('[data-sumar]', cajon);
    sumar.onclick = () => {
      if (sumar.classList.contains('listo')) return;
      agregar(p.id, v.vid, sumar); // efectos.js hace volar la foto al carrito
      sumar.classList.add('listo');
      sumar.textContent = 'Agregado al carrito ✓';
      if (!calma.matches) {
        const flash = document.createElement('div');
        flash.className = 'destello';
        cajon.append(flash);
        flash.animate([{ opacity: 0 }, { opacity: .85, offset: .25 }, { opacity: 0 }], 420).finished.then(() => flash.remove());
      }
      setTimeout(() => cajon.close(), 700);
    };
    cajon.showModal();
    $('.cuerpo-a', cajon).scrollTop = 0;
  };

  window.NES.montarAnillo = (raiz, categoria, lista, clave) => {
    const { $, soles, porId, calma } = window.NES;
    const fin = new AbortController(), señal = { signal: fin.signal };
    const fino = matchMedia('(hover: hover) and (pointer: fine)');
    const N = lista.length, dos = (n) => String(n).padStart(2, '0');
    const fichas = (p) => Object.values(p.specs).filter((x) => x.length <= 18).slice(0, 3);

    raiz.innerHTML = `<div class="escena-a">
      <canvas class="disco-a" aria-hidden="true"></canvas><canvas class="aro-a" aria-hidden="true"></canvas>
      <i class="sombra-a"></i>
      <div class="marca-a" aria-hidden="true"><i></i><b></b></div>
      <div class="equipos-a"></div>
      <div class="copia-a">
        <h1 class="rotulo">${categoria}</h1>
        <p class="indice"><span>01</span><i><i></i></i><span>${dos(N)}</span></p>
        <div class="mascara"><h2></h2></div>
        <div class="resto"><p class="tipo"></p><p class="texto"></p><ul class="chips"></ul>
          <div class="compra"><p class="precio-a"></p><button class="contacto" data-ver>Ver y comprar →</button></div></div>
      </div>
      <div class="puntos-a"></div>
      <p class="pista">⟷ Desliza o arrastra para girar el anillo</p>
      <div class="visor" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></div>
      <span class="sigue" aria-hidden="true">Ver detalle</span>
      <p class="solo-lector" aria-live="polite"></p>
    </div>`;

    const escena = $('.escena-a', raiz), disco = $('.disco-a', raiz), aro = $('.aro-a', raiz);
    const capa = $('.equipos-a', raiz), titulo = $('.mascara h2', raiz), resto = $('.resto', raiz);
    const marca = $('.marca-a', raiz), valor = $('b', marca), puntos = $('.puntos-a', raiz);
    const visor = $('.visor', raiz), sigue = $('.sigue', raiz), pista = $('.pista', raiz);

    const items = lista.map((p, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'equipo-a';
      b.setAttribute('aria-label', `${p.nombre}, ${soles(p.variantes[0].precio)}`);
      b.innerHTML = `<img class="principal" src="${p.imgs[0]}" alt="" draggable="false">`;
      const extras = (COMPLEMENTOS[clave] || []).filter((id) => id !== p.id).map((id, k) => {
        const el = document.createElement('img');
        el.src = porId(id).imgs[0];
        el.alt = '';
        el.className = 'extra-a';
        el.draggable = false;
        b.prepend(el);
        const [x, y, giro, t] = SITIOS[k];
        return { el, x, y, giro, t, s: 0, v: 0, azar: Math.random() * 2 - 1 };
      });
      capa.append(b);
      return { p, i, el: b, foto: $('.principal', b), extras };
    });
    puntos.innerHTML = lista.map((p, i) => `<button type="button" data-punto="${i}" aria-label="${p.nombre}"></button>`).join('');

    let W = 0, H = 0, R = 0, CX = 0, CY = 0, RI = 0, IW = 0, DELTA = 0, SEG = 0, inicio = 0;
    let posS = 0, activo = -1, girado = null, cuadro = 0, antes = 0, tween = 0, quieto = 0, cambio = 0, revuelto = 0;
    let arrastre = null, arrastrado = false, encima = false, glifos = { grabado: [], escala: [] };

    const posicion = () => limitar((scrollY - inicio) / SEG, 0, N - 1);
    const enRango = () => scrollY >= inicio - 2 && scrollY <= inicio + (N - 1) * SEG + 2;

    /* ---------- dibujo ---------- */
    const lienzo = (c) => {
      const d = Math.min(devicePixelRatio || 1, 2), x = c.getContext('2d');
      c.width = W * d; c.height = H * d;
      x.setTransform(d, 0, 0, d, 0, 0);
      return x;
    };
    let ctxAro;
    const dibujarDisco = () => {
      const x = lienzo(disco);
      const g = x.createRadialGradient(CX, CY, R * .6, CX, CY, R);
      g.addColorStop(0, '#111216'); g.addColorStop(1, '#1b1d23');
      x.save();
      x.shadowColor = 'rgba(0,134,195,.35)'; x.shadowBlur = 120; x.shadowOffsetY = -30;
      x.fillStyle = g;
      x.beginPath(); x.arc(CX, CY, R, 0, Math.PI * 2); x.fill();
      x.restore();
      const minimo = Math.max(10, CY - H - 40);
      for (let r = R - 104, k = 0; r > minimo; r -= 4.5, k++) {
        x.strokeStyle = `rgba(255,255,255,${k % 2 ? .018 : .03})`;
        x.beginPath(); x.arc(CX, CY, r, Math.PI, Math.PI * 2); x.stroke();
      }
      const brillo = x.createLinearGradient(CX - W * .4, 0, CX + W * .4, 0);
      brillo.addColorStop(0, 'rgba(255,255,255,0)'); brillo.addColorStop(.5, 'rgba(255,255,255,.07)'); brillo.addColorStop(1, 'rgba(255,255,255,0)');
      x.strokeStyle = brillo; x.lineWidth = 90;
      x.beginPath(); x.arc(CX, CY, R - 60, Math.PI, Math.PI * 2); x.stroke();
      x.lineWidth = 1; x.strokeStyle = 'rgba(255,255,255,.18)';
      [R - .5, R - 16].forEach((r) => { x.beginPath(); x.arc(CX, CY, r, Math.PI, Math.PI * 2); x.stroke(); });
    };
    const preparar = (x, texto, fuente, radio, espacio) => {
      x.font = fuente;
      const salida = [], vuelta = Math.PI * 2 * radio;
      let largo = 0;
      for (let i = 0; largo < vuelta; i++) {
        const c = texto[i % texto.length], w = x.measureText(c).width + espacio;
        salida.push({ c, a: (largo + w / 2) / radio });
        largo += w;
      }
      return salida;
    };
    const dibujarAro = (giro) => {
      const x = ctxAro;
      x.clearRect(0, 0, W, H);
      const medio = Math.asin(Math.min(1, Math.max(CX, W - CX) / (R - 100))) + .12;
      const desde = -Math.PI / 2 - medio, hasta = -Math.PI / 2 + medio;
      const radios = (paso, r1, r2, color) => {
        x.strokeStyle = color; x.beginPath();
        for (let k = Math.ceil((desde - giro) / paso); k * paso + giro <= hasta; k++) {
          const a = k * paso + giro, co = Math.cos(a), si = Math.sin(a), fondo = typeof r2 === 'function' ? r2(k) : r2;
          x.moveTo(CX + co * r1, CY + si * r1);
          x.lineTo(CX + co * fondo, CY + si * fondo);
        }
        x.stroke();
      };
      x.lineWidth = 1.6; radios(4.8 / R, R - 1, R - 14, '#3a3d45');
      x.lineWidth = 1; radios(TAU, R - 20, (k) => R - (k % 5 ? 27 : 34), 'rgba(255,255,255,.28)');
      const letras = (lista2, radio, color, fuente) => {
        x.font = fuente; x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle';
        for (const g of lista2) {
          let a = (g.a + giro) % (Math.PI * 2);
          if (a > Math.PI / 2) a -= Math.PI * 2;
          if (a < -Math.PI * 1.5) a += Math.PI * 2;
          if (a < desde || a > hasta) continue;
          x.save();
          x.translate(CX + Math.cos(a) * radio, CY + Math.sin(a) * radio);
          x.rotate(a + Math.PI / 2);
          x.fillText(g.c, 0, 0);
          x.restore();
        }
      };
      const f = `600 ${Math.max(13, W * .0125)}px 'Kanit', sans-serif`;
      letras(glifos.grabado, R - 58, 'rgba(255,255,255,.34)', f);
      letras(glifos.escala, R - 90, 'rgba(34,184,240,.55)', `500 ${Math.max(11, W * .0095)}px 'Kanit', sans-serif`);
    };

    /* ---------- un cuadro ---------- */
    const pintar = (t) => {
      cuadro = 0;
      const dt = Math.min((t - antes) / 1000 || 1 / 60, 1 / 30);
      antes = t;
      const meta = posicion(), previo = posS;
      posS = calma.matches ? meta : posS + (meta - posS) * (1 - Math.exp(-dt * 11));
      if (Math.abs(meta - posS) < .0008) posS = meta;
      const velocidad = (posS - previo) / dt;
      const desenfoque = calma.matches ? 0 : Math.round(Math.min(7, Math.abs(velocidad) * 2.6) * 2) / 2;
      let vivo = posS !== meta;

      const giro = -posS * DELTA;
      if (girado === null || Math.abs(giro - girado) > 1e-4) { dibujarAro(giro); girado = giro; }

      for (const it of items) {
        const d = it.i - posS, lejos = Math.abs(d) > 1.9;
        it.el.style.visibility = lejos ? 'hidden' : '';
        const objetivo = Math.max(0, 1 - Math.abs(d) * 1.15);
        const a = -Math.PI / 2 + d * DELTA;
        it.extras.forEach((e, k) => {
          if (calma.matches) { e.s = objetivo; e.v = 0; } else {
            e.v += ((90 - 12 * k) * (objetivo - e.s) - 13 * e.v) * dt;
            e.s += e.v * dt;
          }
          if (Math.abs(objetivo - e.s) > .002 || Math.abs(e.v) > .01) vivo = true;
          if (lejos) return;
          const abre = 1 + (1 - e.s) * .9;
          e.el.style.opacity = limitar(e.s * 1.4, 0, 1);
          e.el.style.transform = `translate(-50%, -50%) translate(${e.x * IW * abre}px, ${e.y * IW * abre}px) rotate(${e.giro + (1 - e.s) * 80 * e.azar}deg)`;
        });
        if (lejos) continue;
        const sube = it.i === activo && encima ? 1.035 : 1;
        it.el.style.transform = `translate(${CX + Math.cos(a) * RI - IW / 2}px, ${CY + Math.sin(a) * RI - IW * .336}px) rotate(${a + Math.PI / 2}rad) scale(${sube})`;
        it.foto.style.opacity = 1 - Math.min(.62, Math.abs(d) * .5);
        it.foto.style.filter = `${desenfoque ? `blur(${desenfoque}px) ` : ''}drop-shadow(0 24px 26px rgba(0,0,0,.6))`;
      }
      const cerca = Math.round(posS);
      if (cerca !== activo) elegir(cerca);
      if (vivo) despertar();
    };
    const despertar = () => { if (!cuadro) cuadro = requestAnimationFrame(pintar); };

    /* ---------- cambio de equipo ---------- */
    const revolver = (texto) => {
      clearInterval(revuelto);
      if (calma.matches) { valor.textContent = texto; return; }
      let n = 0;
      revuelto = setInterval(() => {
        n++;
        valor.textContent = [...texto].map((c, i) => (c === ' ' || i < n * texto.length / 9 ? c : 'ABCDEFGH0123456789'[Math.floor(Math.random() * 18)])).join('');
        if (n >= 9) { clearInterval(revuelto); valor.textContent = texto; }
      }, 33);
    };
    const rellenar = (i) => {
      const p = lista[i];
      titulo.textContent = p.nombre;
      $('.tipo', raiz).textContent = p.variantes.length > 1 ? p.variantes.map((o) => o.nombre).join(' · ') : '';
      $('.texto', raiz).textContent = p.resumen;
      $('.chips', raiz).innerHTML = fichas(p).map((x) => `<li>${x}</li>`).join('');
      $('.precio-a', raiz).textContent = soles(p.variantes[0].precio);
    };
    function elegir(i) {
      const primero = activo === -1;
      activo = i;
      const p = lista[i];
      items.forEach((it) => { it.el.tabIndex = it.i === i ? 0 : -1; it.el.classList.toggle('actual', it.i === i); });
      [...puntos.children].forEach((b, k) => b.setAttribute('aria-current', k === i));
      $('.indice span', raiz).textContent = dos(i + 1);
      $('.indice i i', raiz).style.width = `${((i + 1) / N) * 100}%`;
      $('.solo-lector', raiz).textContent = `${p.nombre}, ${soles(p.variantes[0].precio)}`;
      revolver(fichas(p)[0] || soles(p.variantes[0].precio));
      clearTimeout(cambio);
      if (primero || calma.matches) { rellenar(i); return; }
      escena.classList.add('saliendo');
      cambio = setTimeout(() => {
        rellenar(activo);
        escena.classList.remove('saliendo');
        escena.classList.add('entrando');
        titulo.offsetWidth; // fija el punto de partida de la entrada
        escena.classList.remove('entrando');
      }, 300);
    }

    /* ---------- movimiento ---------- */
    const pararTween = () => { cancelAnimationFrame(tween); tween = 0; };
    const ir = (i) => {
      pararTween();
      const desde = scrollY, a = inicio + limitar(i, 0, N - 1) * SEG;
      if (calma.matches || Math.abs(a - desde) < 2) { scrollTo({ top: a, behavior: 'instant' }); return; }
      const t0 = performance.now();
      const paso = (t) => {
        const k = limitar((t - t0) / 760, 0, 1);
        const e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
        scrollTo({ top: desde + (a - desde) * e, behavior: 'instant' });
        tween = k < 1 ? requestAnimationFrame(paso) : 0;
      };
      tween = requestAnimationFrame(paso);
    };
    const usada = () => { pista.classList.add('fuera'); };
    const abrir = (i) => abrirCajon(lista[i], i, N, categoria);

    let acumulado = 0, candado = 0;
    escena.addEventListener('wheel', (e) => {
      if (e.ctrlKey || !enRango()) return;
      const sentido = Math.sign(e.deltaY), actual = Math.round(posicion());
      // en los extremos la página sigue su camino
      if (!sentido || (sentido < 0 && actual === 0) || (sentido > 0 && actual === N - 1)) { acumulado = 0; return; }
      e.preventDefault();
      usada();
      if (performance.now() < candado) return;
      acumulado += e.deltaY * (e.deltaMode ? 16 : 1);
      if (Math.abs(acumulado) > 24) {
        ir(actual + Math.sign(acumulado));
        acumulado = 0;
        candado = performance.now() + 620;
      }
    }, { passive: false, signal: fin.signal });

    escena.addEventListener('pointerdown', (e) => {
      arrastrado = false;
      if (N < 2 || e.button !== 0 || e.target.closest('.copia-a, .puntos-a')) return;
      const r = escena.getBoundingClientRect();
      if (Math.hypot(e.clientX - r.left - CX, e.clientY - r.top - CY) > R + 60) return;
      pararTween();
      arrastre = { x: e.clientX, pos: posicion(), id: e.pointerId, ux: e.clientX, ut: e.timeStamp, vel: 0 };
    }, señal);
    escena.addEventListener('pointermove', (e) => {
      if (fino.matches && e.pointerType === 'mouse') sobre(e);
      if (!arrastre || e.pointerId !== arrastre.id) return;
      const dx = e.clientX - arrastre.x;
      if (!arrastrado && Math.abs(dx) < 6) return;
      if (!arrastrado) { arrastrado = true; escena.setPointerCapture(e.pointerId); escena.classList.add('agarrando'); usada(); }
      const dt = (e.timeStamp - arrastre.ut) / 1000;
      if (dt > 0) arrastre.vel = -(e.clientX - arrastre.ux) / (RI * DELTA) / dt;
      arrastre.ux = e.clientX; arrastre.ut = e.timeStamp;
      scrollTo({ top: inicio + limitar(arrastre.pos - dx / (RI * DELTA), 0, N - 1) * SEG, behavior: 'instant' });
    }, señal);
    const soltar = (e) => {
      if (!arrastre || e.pointerId !== arrastre.id) return;
      const vel = arrastre.vel;
      arrastre = null;
      escena.classList.remove('agarrando');
      if (arrastrado) ir(Math.round(posicion() + limitar(vel * .22, -1.2, 1.2)));
    };
    escena.addEventListener('pointerup', soltar, señal);
    escena.addEventListener('pointercancel', soltar, señal);

    const apagar = () => {
      if (encima) { encima = false; despertar(); }
      visor.classList.remove('visible');
      sigue.classList.remove('visible');
    };
    function sobre(e) {
      const el = e.target.closest?.('.equipo-a.actual');
      if (!el || arrastrado && arrastre) return apagar();
      const r = escena.getBoundingClientRect(), caja = items[activo].foto.getBoundingClientRect();
      visor.style.cssText = `left:${caja.left - r.left - 14}px;top:${caja.top - r.top - 14}px;width:${caja.width + 28}px;height:${caja.height + 28}px`;
      sigue.style.transform = `translate(${e.clientX - r.left + 18}px, ${e.clientY - r.top + 18}px)`;
      visor.classList.add('visible');
      sigue.classList.add('visible');
      if (!encima) { encima = true; despertar(); }
    }
    escena.addEventListener('pointerleave', apagar, señal);

    escena.addEventListener('click', (e) => {
      const punto = e.target.closest('[data-punto]');
      if (punto) { usada(); ir(+punto.dataset.punto); return; }
      if (e.target.closest('[data-ver]')) { abrir(activo); return; }
      const eq = e.target.closest('.equipo-a');
      if (!eq || (arrastrado && e.detail)) return;
      const i = items.findIndex((it) => it.el === eq);
      if (i === activo) abrir(i); else { usada(); ir(i); }
    }, señal);

    document.addEventListener('keydown', (e) => {
      if (document.querySelector('dialog[open]') || !enRango() || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        usada();
        ir(Math.round(posicion()) + (e.key === 'ArrowRight' ? 1 : -1));
      } else if (e.key === 'Enter' && !e.target.closest('a, button, input, summary')) abrir(activo);
    }, señal);

    addEventListener('scroll', () => {
      apagar();
      despertar();
      clearTimeout(quieto);
      // al detenerse el scroll, el anillo encaja en el equipo más cercano
      quieto = setTimeout(() => {
        if (tween || arrastre || !enRango() || document.querySelector('dialog[open]')) return;
        const p = posicion();
        if (Math.abs(p - Math.round(p)) > .004) ir(Math.round(p));
      }, 170);
    }, { passive: true, signal: fin.signal });
    addEventListener('touchstart', pararTween, { passive: true, signal: fin.signal });

    const medir = () => {
      const menu = $('.submenu').offsetHeight;
      W = escena.clientWidth;
      H = Math.max(520, innerHeight - menu);
      const movil = W < 860;
      R = movil ? W * 1.5 : W * 1.45;
      CX = movil ? W * .5 : W * .6;
      CY = (movil ? H * .43 : H * .29) + R;
      RI = R - (movil ? H * .22 : H * .27);
      IW = movil ? W * .74 : Math.min(W * .31, H * .72);
      DELTA = (movil ? W * .92 : W * .47) / RI;
      SEG = innerHeight * .8;
      raiz.style.height = `${H + (N - 1) * SEG}px`;
      escena.style.height = `${H}px`;
      escena.style.top = `${menu}px`;
      inicio = raiz.getBoundingClientRect().top + scrollY - menu;
      capa.style.setProperty('--iw', `${IW}px`);
      marca.style.transform = `translate(${CX}px, ${CY - R - 26}px)`;
      pista.style.left = `${CX}px`;
      dibujarDisco();
      ctxAro = lienzo(aro);
      glifos = {
        grabado: preparar(ctxAro, GRABADO, `600 ${Math.max(13, W * .0125)}px 'Kanit', sans-serif`, R - 58, Math.max(13, W * .0125) * .42),
        escala: preparar(ctxAro, ESCALA, `500 ${Math.max(11, W * .0095)}px 'Kanit', sans-serif`, R - 90, 4),
      };
      girado = null;
      posS = posicion();
      despertar();
    };
    addEventListener('resize', medir, señal);
    medir();
    document.fonts.ready.then(() => { if (!fin.signal.aborted) medir(); });

    return () => {
      fin.abort();
      pararTween();
      cancelAnimationFrame(cuadro);
      clearTimeout(quieto);
      clearTimeout(cambio);
      clearInterval(revuelto);
      cajon?.close();
      raiz.innerHTML = '';
      raiz.style.height = '';
    };
  };
})();
