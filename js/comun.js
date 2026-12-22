// Piezas compartidas por las cuatro secciones: cabecera, pie, asesores,
// ficha de producto, comparador y carrito.
(() => {
  const { productos, asesores, redes, numeroPedidos, tienda } = window.NES;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calma = matchMedia('(prefers-reduced-motion: reduce)');
  const soles = (n) => 'S/ ' + n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const porId = (id) => productos.find((p) => p.id === id);
  const wa = (tel, texto) => `https://wa.me/${tel}?text=${encodeURIComponent(texto)}`;
  const leer = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };

  const icono = {
    bolsa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/></svg>',
    chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7L4 20Z"/></svg>',
    cerrar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg>',
    flecha: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  };

  /* ---------- cabecera y pie ---------- */
  const paginas = [['index.html', 'Inicio'], ['equipos.html', 'Equipos'], ['sistema.html', 'Sistema'], ['nosotros.html', 'Nosotros']];
  const actual = document.body.dataset.pagina;
  const cinta = ['Impresoras térmicas', 'Gavetas de dinero', 'Lectores de códigos', 'Pantallas', 'Facturación electrónica', '1 año de garantía en equipos de punto de venta']
    .map((t) => `<span>${t}</span>`).join('');

  document.body.insertAdjacentHTML('afterbegin', `
    <a class="saltar" href="#contenido">Ir al contenido</a>
    <div class="cinta" aria-hidden="true"><div>${cinta}${cinta}</div></div>
    <header class="cabecera">
      <a class="marca" href="index.html" aria-label="NES, ir al inicio"><img src="assets/img/logo-nes.png" alt="NES" width="88" height="36"></a>
      <nav id="nav" aria-label="Secciones">${paginas.map(([u, n]) => `<a href="${u}"${n === actual ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
      <div class="cabecera-acciones">
        <button class="boton boton-claro" data-abrir="carrito" aria-label="Abrir carrito">${icono.bolsa}<span class="solo-ancho">Carrito</span><b class="contador" data-contador>0</b></button>
        <button class="boton" data-asesor>Cotizar</button>
        <button class="boton boton-claro boton-menu" aria-controls="nav" aria-expanded="false" aria-label="Menú">${icono.menu}</button>
      </div>
    </header>`);

  document.body.insertAdjacentHTML('beforeend', `
    <footer class="pie">
      <div class="pie-fila">
        <div><h3>Secciones</h3>${paginas.map(([u, n]) => `<a href="${u}">${n}</a>`).join('')}</div>
        <div><h3>Asesores</h3>${asesores.map((a) => `<a href="${wa(a.tel, 'Hola, quiero información sobre NES.')}" target="_blank" rel="noopener">${a.nombre} · ${a.rol}</a>`).join('')}</div>
        <div><h3>Redes</h3>${redes.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</div>
      </div>
      <p class="pie-marca" aria-hidden="true">NES</p>
      <p class="pie-legal">© ${new Date().getFullYear()} NeaBit Electronic Store S.A.C. · Precios en soles, sujetos a cambio.</p>
    </footer>
    <button class="flotante" data-asesor aria-label="Hablar con un asesor">${icono.chat}<span>Asesor</span></button>

    <dialog class="modal" id="asesores" aria-labelledby="asesores-t">
      <button class="cerrar" data-cerrar aria-label="Cerrar">${icono.cerrar}</button>
      <h2 id="asesores-t">¿Con quién quieres hablar?</h2>
      <p class="suave" data-contexto></p>
      <ul class="lista-asesores" data-lista></ul>
    </dialog>
    <dialog class="cajon" id="ficha" aria-label="Detalle del producto"></dialog>
    <dialog class="cajon" id="carrito" aria-label="Carrito"></dialog>
    <dialog class="modal modal-ancho" id="comparador" aria-label="Comparación de equipos"></dialog>
    <div class="bandeja" data-bandeja hidden></div>
    <p class="aviso" role="status" aria-live="polite" data-aviso></p>`);

  const botonMenu = $('.boton-menu');
  botonMenu.addEventListener('click', () => {
    const abierto = botonMenu.getAttribute('aria-expanded') !== 'true';
    botonMenu.setAttribute('aria-expanded', abierto);
    $('#nav').classList.toggle('abierto', abierto);
  });

  let tAviso;
  const avisar = (texto) => {
    const el = $('[data-aviso]');
    el.textContent = texto;
    el.classList.add('visible');
    clearTimeout(tAviso);
    tAviso = setTimeout(() => el.classList.remove('visible'), 2800);
  };

  /* ---------- asesores ---------- */
  const pedirAsesor = (contexto) => {
    const texto = contexto ? `Hola, quiero cotizar: ${contexto}.` : 'Hola, quiero cotizar un equipo o sistema NES.';
    $('[data-contexto]').textContent = contexto ? `Consulta sobre: ${contexto}` : 'Te responden por WhatsApp con precios y promociones.';
    $('[data-lista]').innerHTML = asesores.map((a) => `<li><a href="${wa(a.tel, texto)}" target="_blank" rel="noopener">
      <span><b>${a.nombre}</b><small>${a.rol} · +${a.tel.slice(0, 2)} ${a.tel.slice(2)}</small></span>${icono.flecha}</a></li>`).join('');
    $('#asesores').showModal();
  };

  /* ---------- carrito ---------- */
  let carrito = leer('nes-carrito', []).filter((l) => porId(l.id)?.variantes.some((v) => v.vid === l.vid));
  const datosLinea = (l) => { const p = porId(l.id); return { p, v: p.variantes.find((v) => v.vid === l.vid) }; };
  const total = () => carrito.reduce((s, l) => s + datosLinea(l).v.precio * l.n, 0);

  const pintarCarrito = () => {
    const unidades = carrito.reduce((s, l) => s + l.n, 0);
    $('[data-contador]').textContent = unidades;
    const resumen = carrito.map((l) => { const { p, v } = datosLinea(l); return `- ${l.n} × ${p.nombre}${v.nombre ? ` (${v.nombre})` : ''}: ${soles(v.precio * l.n)}`; }).join('\n');
    $('#carrito').innerHTML = `
      <button class="cerrar" data-cerrar aria-label="Cerrar">${icono.cerrar}</button>
      <h2>Tu carrito</h2>
      ${!carrito.length ? '<p class="suave">Todavía no agregaste equipos.</p><a class="boton" href="equipos.html#catalogo">Ver equipos</a>' : `
      <ul class="lineas">${carrito.map((l, i) => { const { p, v } = datosLinea(l); return `<li>
        <img src="${p.imgs[0]}" alt="">
        <div><b>${p.nombre}</b><small>${v.nombre ? v.nombre + ' · ' : ''}${soles(v.precio)}</small>
          <span class="cantidad"><button data-menos="${i}" aria-label="Quitar una unidad">−</button><output>${l.n}</output><button data-mas="${i}" aria-label="Agregar una unidad">+</button></span></div>
        <button class="quitar" data-quitar="${i}">Quitar</button></li>`; }).join('')}</ul>
      <div class="total"><span>Total</span><b>${soles(total())}</b></div>
      <a class="boton boton-ancho" href="${tienda}/cart/${carrito.map((l) => `${l.vid}:${l.n}`).join(',')}" target="_blank" rel="noopener">Pagar en línea</a>
      <a class="boton boton-claro boton-ancho" href="${wa(numeroPedidos, `Hola, quiero pedir:\n${resumen}\nTotal: ${soles(total())}`)}" target="_blank" rel="noopener">Pedir por WhatsApp</a>
      <p class="suave">El pago se completa en la tienda segura de posnes.com.</p>`}`;
  };

  const cambiarCarrito = () => { guardar('nes-carrito', carrito); pintarCarrito(); };

  const volar = (desde) => {
    if (calma.matches || !desde) return;
    const a = desde.getBoundingClientRect(), b = $('[data-contador]').getBoundingClientRect();
    const copia = desde.cloneNode();
    copia.className = 'volando';
    copia.removeAttribute('style');
    Object.assign(copia.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
    document.body.append(copia);
    const dx = b.left - a.left - a.width / 2, dy = b.top - a.top - a.height / 2;
    copia.animate([
      { transform: 'none', opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 90}px) scale(.5)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.08)`, opacity: 0.4 },
    ], { duration: 700, easing: 'cubic-bezier(.77,0,.175,1)' }).finished.finally(() => copia.remove());
  };

  const agregar = (id, vid, n = 1, desde) => {
    const p = porId(id);
    vid ??= p.variantes[0].vid;
    const linea = carrito.find((l) => l.vid === vid);
    if (linea) linea.n += n; else carrito.push({ id, vid, n });
    volar(desde);
    cambiarCarrito();
    $('[data-contador]').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 300, delay: calma.matches ? 0 : 550 });
    avisar(`${p.nombre} agregado al carrito`);
  };

  /* ---------- ficha de producto ---------- */
  const abrirFicha = (id) => {
    const p = porId(id), d = $('#ficha');
    let v = p.variantes[0];
    d.innerHTML = `
      <button class="cerrar" data-cerrar aria-label="Cerrar">${icono.cerrar}</button>
      <div class="plato"><img src="${p.imgs[0]}" alt="${p.nombre}"></div>
      ${p.imgs.length > 1 ? `<div class="miniaturas">${p.imgs.map((src, i) => `<button data-foto="${src}" aria-label="Ver foto ${i + 1}"><img src="${src}" alt=""></button>`).join('')}</div>` : ''}
      <h2>${p.nombre}</h2>
      <p>${p.resumen}</p>
      <dl class="specs">${Object.entries(p.specs).map(([k, x]) => `<div><dt>${k}</dt><dd>${x}</dd></div>`).join('')}</dl>
      ${p.variantes.length > 1 ? `<fieldset class="variantes"><legend>Elige una opción</legend>${p.variantes.map((o, i) => `<label><input type="radio" name="v" value="${o.vid}"${i ? '' : ' checked'}><span>${o.nombre}<b>${soles(o.precio)}</b></span></label>`).join('')}</fieldset>` : ''}
      <div class="ficha-pie">
        <button class="boton boton-ancho" data-comprar>Agregar al carrito · ${soles(v.precio)}</button>
        <button class="boton boton-claro boton-ancho" data-asesor="${p.nombre}">Consultar con un asesor</button>
      </div>`;
    d.onchange = (e) => {
      v = p.variantes.find((o) => o.vid === +e.target.value);
      $('[data-comprar]', d).textContent = `Agregar al carrito · ${soles(v.precio)}`;
    };
    $('[data-comprar]', d).onclick = () => {
      const foto = $('.plato img', d);
      agregar(p.id, v.vid, 1, foto);
      d.close();
    };
    const plato = $('.plato', d);
    plato.onpointermove = (e) => {
      if (calma.matches || e.pointerType !== 'mouse') return;
      const r = plato.getBoundingClientRect();
      plato.firstElementChild.style.transform = `perspective(700px) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 24}deg) rotateX(${(0.5 - (e.clientY - r.top) / r.height) * 20}deg)`;
    };
    plato.onpointerleave = () => { plato.firstElementChild.style.transform = ''; };
    d.showModal();
    d.scrollTop = 0;
  };

  /* ---------- comparador ---------- */
  let comparar = leer('nes-comparar', []).filter(porId);
  const pintarBandeja = () => {
    const b = $('[data-bandeja]');
    b.hidden = !comparar.length;
    b.innerHTML = `<span>${comparar.map((id) => `<img src="${porId(id).imgs[0]}" alt="${porId(id).nombre}">`).join('')}</span>
      <p>${comparar.length < 2 ? 'Elige otro equipo para comparar' : `${comparar.length} equipos elegidos`}</p>
      <button class="boton" data-ver-comparacion${comparar.length < 2 ? ' disabled' : ''}>Comparar</button>
      <button class="boton boton-claro" data-limpiar>Limpiar</button>`;
    $$('[data-comparar]').forEach((c) => { c.checked = comparar.includes(c.dataset.comparar); });
  };
  const verComparacion = () => {
    const lista = comparar.map(porId);
    const claves = [...new Set(lista.flatMap((p) => Object.keys(p.specs)))];
    $('#comparador').innerHTML = `
      <button class="cerrar" data-cerrar aria-label="Cerrar">${icono.cerrar}</button>
      <h2>Compara</h2>
      <div class="tabla"><table>
        <thead><tr><td></td>${lista.map((p) => `<th scope="col"><img src="${p.imgs[0]}" alt="">${p.nombre}</th>`).join('')}</tr></thead>
        <tbody><tr><th scope="row">Precio</th>${lista.map((p) => `<td><b>${soles(p.variantes[0].precio)}</b></td>`).join('')}</tr>
          ${claves.map((k) => `<tr><th scope="row">${k}</th>${lista.map((p) => `<td>${p.specs[k] ?? '—'}</td>`).join('')}</tr>`).join('')}
          <tr><th></th>${lista.map((p) => `<td><button class="boton" data-agregar="${p.id}">Agregar</button></td>`).join('')}</tr></tbody>
      </table></div>`;
    $('#comparador').showModal();
  };

  /* ---------- delegación de eventos ---------- */
  document.addEventListener('click', (e) => {
    const t = e.target.closest('button, a');
    // clic fuera del contenido de un diálogo lo cierra
    if (e.target instanceof HTMLDialogElement) {
      const r = e.target.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close();
    }
    if (!t) return;
    const d = t.dataset;
    if ('cerrar' in d) t.closest('dialog').close();
    else if ('asesor' in d) { $$('dialog[open]').forEach((x) => x.close()); pedirAsesor(d.asesor); }
    else if (d.abrir === 'carrito') $('#carrito').showModal();
    else if (d.ficha) abrirFicha(d.ficha);
    else if (d.agregar) agregar(d.agregar, undefined, 1, t.closest('[data-producto]')?.querySelector('img'));
    else if (d.foto) $('#ficha .plato img').src = d.foto;
    else if (d.mas) { carrito[+d.mas].n++; cambiarCarrito(); }
    else if (d.menos) { const l = carrito[+d.menos]; if (--l.n < 1) carrito.splice(+d.menos, 1); cambiarCarrito(); }
    else if (d.quitar) { carrito.splice(+d.quitar, 1); cambiarCarrito(); }
    else if ('verComparacion' in d) verComparacion();
    else if ('limpiar' in d) { comparar = []; guardar('nes-comparar', comparar); pintarBandeja(); }
  });
  document.addEventListener('change', (e) => {
    const id = e.target.dataset?.comparar;
    if (!id) return;
    if (e.target.checked && comparar.length >= 3) { e.target.checked = false; avisar('Puedes comparar hasta 3 equipos'); return; }
    comparar = e.target.checked ? [...comparar, id] : comparar.filter((x) => x !== id);
    guardar('nes-comparar', comparar);
    pintarBandeja();
  });

  const tarjeta = (p) => `<article class="tarjeta" data-producto="${p.id}">
      <button class="tarjeta-foto" data-ficha="${p.id}" aria-label="Ver ${p.nombre}"><img src="${p.imgs[0]}" alt="" loading="lazy"></button>
      <h3>${p.nombre}</h3>
      <p>${p.resumen}</p>
      <p class="precio">${p.variantes.length > 1 ? '<small>desde </small>' : ''}${soles(p.variantes[0].precio)}</p>
      <div class="tarjeta-acciones"><button class="boton" data-agregar="${p.id}">Agregar</button><button class="boton boton-claro" data-ficha="${p.id}">Ver detalle</button></div>
      <label class="check"><input type="checkbox" data-comparar="${p.id}"> Comparar</label>
    </article>`;

  Object.assign(window.NES, { $, $$, soles, porId, wa, icono, calma, avisar, tarjeta, abrirFicha, pintarBandeja });
  pintarCarrito();
  pintarBandeja();
})();
