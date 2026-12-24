// Tienda: asesores, catálogo por categoría, ficha, comparador, carrito y garantía.
(() => {
  const { productos, asesores, numeroPedidos, tienda } = window.NES;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const soles = (n) => 'S/ ' + n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const porId = (id) => productos.find((p) => p.id === id);
  const wa = (tel, texto) => `https://wa.me/${tel}?text=${encodeURIComponent(texto)}`;
  const leer = (k) => { try { return JSON.parse(localStorage.getItem(k)) ?? []; } catch { return []; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };
  const icono = {
    cerrar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    flecha: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  };
  const cerrar = `<button class="cerrar" data-cerrar aria-label="Cerrar">${icono.cerrar}</button>`;

  document.body.insertAdjacentHTML('beforeend', `
    <dialog class="modal" id="asesores" aria-label="Asesores"></dialog>
    <dialog class="modal ancho" id="categoria" aria-label="Modelos"></dialog>
    <dialog class="cajon" id="ficha" aria-label="Detalle del producto"></dialog>
    <dialog class="modal ancho" id="comparador" aria-label="Comparación"></dialog>
    <dialog class="modal garantia" id="garantia" aria-label="Garantía">${cerrar}
      <h2>Garantía y soporte</h2>
      <p>Equipos de punto de venta: <b>1 año</b>. Otros productos: <b>3 meses</b>, desde el recojo o la emisión del comprobante. Conserva la caja original y sus accesorios.</p>
      <h3>Cubre</h3><ul><li>Fallas electrónicas internas por defecto de fábrica.</li><li>Mal funcionamiento sin evidencia de daño externo.</li></ul>
      <h3>No cubre</h3><ul><li>Golpes, humedad, insectos o suciedad interna.</li><li>Manipulación por terceros o sellos alterados.</li><li>Mala instalación eléctrica o uso inadecuado.</li></ul>
      <h3>Cómo usarla</h3><p>Escríbenos y te indicamos cómo enviar el equipo. El envío al centro técnico lo asume el cliente.</p>
    </dialog>
    <a class="bolsa" href="carrito.html" aria-label="Ver carrito"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/></svg><b data-contador>0</b></a>
    <p class="aviso" popover="manual" role="status"></p>`);

  let tAviso;
  const avisar = (texto) => {
    const el = $('.aviso');
    el.textContent = texto;
    if (el.matches(':popover-open')) el.hidePopover();
    el.showPopover(); // queda por encima de cualquier ventana abierta
    clearTimeout(tAviso);
    tAviso = setTimeout(() => el.hidePopover(), 2600);
  };

  /* asesores */
  const pedirAsesor = (contexto) => {
    const texto = contexto ? `Hola, quiero cotizar: ${contexto}.` : 'Hola, quiero cotizar un equipo o sistema NES.';
    $('#asesores').innerHTML = `${cerrar}<h2>¿Con quién hablas?</h2>
      <p class="suave">${contexto ? `Consulta sobre: ${contexto}` : 'Te responden por WhatsApp con precios y promociones.'}</p>
      <ul class="asesores">${asesores.map((a) => `<li><a href="${wa(a.tel, texto)}" target="_blank" rel="noopener"><span>${a.nombre}<small>${a.rol} · +51 ${a.tel.slice(2)}</small></span>${icono.flecha}</a></li>`).join('')}</ul>`;
    $('#asesores').showModal();
  };

  /* comparador */
  let comparar = leer('nes-comparar').filter(porId);
  const pintarBandeja = () => {
    $$('[data-comparar]').forEach((c) => { c.checked = comparar.includes(c.dataset.comparar); });
    const b = $('.bandeja');
    if (!b) return;
    b.hidden = !comparar.length;
    b.innerHTML = `<span>${comparar.length} para comparar</span><button class="fantasma" data-ver-comparacion${comparar.length < 2 ? ' disabled style="opacity:.4"' : ''}>Comparar</button><button class="fantasma" data-limpiar>Limpiar</button>`;
  };
  const tablaComparacion = (lista) => {
    const claves = [...new Set(lista.flatMap((p) => Object.keys(p.specs)))];
    return `<div class="tabla"><table>
      <thead><tr><td></td>${lista.map((p) => `<th scope="col"><img src="${p.imgs[0]}" alt="">${p.nombre}</th>`).join('')}</tr></thead>
      <tbody><tr><th scope="row">Precio</th>${lista.map((p) => `<td><b>${soles(p.variantes[0].precio)}</b></td>`).join('')}</tr>
      ${claves.map((k) => `<tr><th scope="row">${k}</th>${lista.map((p) => `<td>${p.specs[k] ?? '—'}</td>`).join('')}</tr>`).join('')}
      <tr><td></td>${lista.map((p) => `<td><button class="contacto" data-agregar="${p.id}">Agregar</button></td>`).join('')}</tr></tbody></table></div>`;
  };
  const verComparacion = () => {
    $('#comparador').innerHTML = `${cerrar}<h2>Compara</h2>${tablaComparacion(comparar.map(porId))}`;
    $('#comparador').showModal();
  };

  /* catálogo por categoría */
  const tarjeta = (p) => `<article class="producto">
    <button class="foto" data-ficha="${p.id}" aria-label="Ver ${p.nombre}"><img src="${p.imgs[0]}" alt="" loading="lazy"></button>
    <h3>${p.nombre}</h3><p>${p.resumen}</p>
    <div class="precio">${p.variantes.length > 1 ? '<small>desde </small>' : ''}${soles(p.variantes[0].precio)}</div>
    <div class="acciones"><button class="contacto" data-agregar="${p.id}">Agregar</button><button class="fantasma" data-ficha="${p.id}">Detalle</button></div>
    <label class="check"><input type="checkbox" data-comparar="${p.id}"> Comparar</label></article>`;
  const abrirCategoria = (titulo, cats) => {
    const d = $('#categoria');
    d.innerHTML = `${cerrar}<h2>${titulo}</h2><div class="rejilla">${productos.filter((p) => cats.includes(p.cat)).map(tarjeta).join('')}</div><div class="bandeja" hidden></div>`;
    d.showModal();
    d.scrollTop = 0;
    pintarBandeja();
  };

  /* carrito */
  let carrito = leer('nes-carrito').filter((l) => porId(l.id)?.variantes.some((v) => v.vid === l.vid));
  const datos = (l) => { const p = porId(l.id); return { p, v: p.variantes.find((v) => v.vid === l.vid) }; };
  const pintarCarrito = () => {
    const unidades = carrito.reduce((s, l) => s + l.n, 0);
    const total = carrito.reduce((s, l) => s + datos(l).v.precio * l.n, 0);
    const resumen = carrito.map((l) => { const { p, v } = datos(l); return `- ${l.n} × ${p.nombre}${v.nombre ? ` (${v.nombre})` : ''}: ${soles(v.precio * l.n)}`; }).join('\n');
    $('[data-contador]').textContent = unidades;
    $('[data-contador]').hidden = !unidades;
    $('.bolsa').setAttribute('aria-label', `Ver carrito, ${unidades} ${unidades === 1 ? 'producto' : 'productos'}`);
    const carro = $('[data-carro]'); // solo existe en carrito.html
    if (!carro) return;
    // los equipos que no están en Shopify no tienen un ID numérico
    const enLinea = carrito.every((l) => typeof l.vid === 'number');
    carro.innerHTML = !carrito.length ? `<div class="carro-vacio"><p>Todavía no agregaste equipos.</p><a class="contacto" href="equipos.html">Ver equipos</a></div>` : `
      <div class="carro">
        <ul class="lineas">${carrito.map((l, i) => { const { p, v } = datos(l); return `<li><img src="${p.imgs[0]}" alt="">
          <div><b>${p.nombre}</b><small>${v.nombre ? v.nombre + ' · ' : ''}${soles(v.precio)} c/u</small>
          <span class="cantidad"><button data-menos="${i}" aria-label="Quitar una unidad de ${p.nombre}">−</button><output>${l.n}</output><button data-mas="${i}" aria-label="Agregar una unidad de ${p.nombre}">+</button>
          <button class="quitar" data-quitar="${i}" aria-label="Quitar ${p.nombre} del carrito">Quitar</button></span></div>
          <strong>${soles(v.precio * l.n)}</strong></li>`; }).join('')}</ul>
        <aside class="pago" aria-label="Resumen y pago">
          <h2>Resumen</h2>
          <div class="total-carrito"><span>Total</span><span>${soles(total)}</span></div>
          <div class="pila">${enLinea ? `<a class="contacto" href="${tienda}/cart/${carrito.map((l) => `${l.vid}:${l.n}`).join(',')}" target="_blank" rel="noopener">Pagar en línea</a>` : ''}
          <a class="fantasma" href="${wa(numeroPedidos, `Hola, quiero pedir:\n${resumen}\nTotal: ${soles(total)}`)}" target="_blank" rel="noopener">Pedir por WhatsApp</a></div>
          <p class="suave">${enLinea ? 'Pagas con Mercado Pago en la pantalla de pago de posnes.com. Ahí ingresas tus datos de envío y de pago.' : 'Tu carrito tiene equipos que todavía no se pagan en línea: haz el pedido por WhatsApp.'}</p>
          <a class="enlace-seguir" href="equipos.html">Seguir comprando</a>
        </aside>
      </div>`;
  };
  const cambiar = () => { guardar('nes-carrito', carrito); pintarCarrito(); };
  const agregar = (id, vid, origen) => {
    const p = porId(id);
    vid ??= p.variantes[0].vid;
    const linea = carrito.find((l) => l.vid === vid);
    if (linea) linea.n++; else carrito.push({ id, vid, n: 1 });
    cambiar();
    // foto desde la que sale el vuelo al carrito
    const foto = origen?.closest('.producto, .tarjeta-c, dialog')?.querySelector('.foto img, .plato img') ?? $('.plato-v[tabindex="0"] img');
    document.dispatchEvent(new CustomEvent('nes:agregado', { detail: { desde: foto, src: p.imgs[0] } }));
    avisar(`${p.nombre} agregado al carrito`);
  };

  /* ficha */
  const abrirFicha = (id) => {
    const p = porId(id), d = $('#ficha');
    let v = p.variantes[0];
    d.innerHTML = `${cerrar}
      <div class="plato"><img src="${p.imgs[0]}" alt="${p.nombre}"></div>
      ${p.imgs.length > 1 ? `<div class="minis">${p.imgs.map((s, i) => `<button data-foto="${s}" aria-label="Foto ${i + 1}"><img src="${s}" alt=""></button>`).join('')}</div>` : ''}
      <h2>${p.nombre}</h2><p>${p.resumen}</p>
      <dl>${Object.entries(p.specs).map(([k, x]) => `<div><dt>${k}</dt><dd>${x}</dd></div>`).join('')}</dl>
      ${p.variantes.length > 1 ? `<fieldset>${p.variantes.map((o, i) => `<label><input type="radio" name="v" value="${o.vid}"${i ? '' : ' checked'}><span>${o.nombre}<br><b>${soles(o.precio)}</b></span></label>`).join('')}</fieldset>` : ''}
      <div class="pila"><button class="contacto" data-comprar>Agregar · ${soles(v.precio)}</button><button class="fantasma" data-asesor="${p.nombre}">Consultar con un asesor</button></div>`;
    d.onchange = (e) => { v = p.variantes.find((o) => o.vid === +e.target.value); $('[data-comprar]', d).textContent = `Agregar · ${soles(v.precio)}`; };
    $('[data-comprar]', d).onclick = (ev) => { agregar(p.id, v.vid, ev.currentTarget); d.close(); };
    d.showModal();
    d.scrollTop = 0;
  };

  document.addEventListener('click', (e) => {
    if (e.target instanceof HTMLDialogElement) { // clic en el fondo
      const r = e.target.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close();
    }
    const t = e.target.closest('button, a');
    if (!t) return;
    const d = t.dataset;
    if ('cerrar' in d) t.closest('dialog').close();
    else if ('asesor' in d) { $$('dialog[open]').forEach((x) => x.close()); pedirAsesor(d.asesor); }
    else if (d.quitar) { carrito.splice(+d.quitar, 1); cambiar(); }
    else if ('garantia' in d) $('#garantia').showModal();
    else if (d.ficha) abrirFicha(d.ficha);
    else if (d.agregar) agregar(d.agregar, undefined, t);
    else if (d.foto) $('#ficha .plato img').src = d.foto;
    else if (d.mas) { carrito[+d.mas].n++; cambiar(); }
    else if (d.menos) { if (--carrito[+d.menos].n < 1) carrito.splice(+d.menos, 1); cambiar(); }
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

  const calma = matchMedia('(prefers-reduced-motion: reduce)');
  // el menú flotante se esconde al bajar y vuelve al subir
  const menu = $('.nav');
  if (menu) {
    // el carrito va dentro de la barra, a la derecha
    menu.append($('.bolsa'));
    document.addEventListener('nes:agregado', () => menu.classList.remove('oculta'));
    let antes = scrollY;
    addEventListener('scroll', () => {
      if (Math.abs(scrollY - antes) < 6) return;
      menu.classList.toggle('oculta', scrollY > antes && scrollY > 120);
      antes = scrollY;
    }, { passive: true });
  }

  Object.assign(window.NES, { $, $$, soles, abrirCategoria, porId, calma, tarjeta, pintarBandeja, tablaComparacion, agregar });
  pintarCarrito();
  // si el carrito cambia en otra pestaña o se vuelve con "atrás", se repinta
  const releer = () => { carrito = leer('nes-carrito').filter((l) => porId(l.id)?.variantes.some((v) => v.vid === l.vid)); pintarCarrito(); };
  addEventListener('storage', releer);
  addEventListener('pageshow', (e) => { if (e.persisted) releer(); });
})();
