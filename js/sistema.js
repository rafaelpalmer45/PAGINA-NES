// Sección Sistema: caja de demostración que "imprime" un comprobante.
(() => {
  const { $, $$, porId, tarjeta, avisar, calma, pintarBandeja } = window.NES;
  const carta = {
    tienda: [['Gaseosa 500 ml', 3.5], ['Arroz 1 kg', 4.8], ['Aceite 1 L', 11.5], ['Pan de molde', 8.9], ['Leche', 4.2], ['Detergente', 9.9]],
    restaurante: [['Menú del día', 14], ['Lomo saltado', 26], ['Ceviche', 28], ['Chicha 1 L', 12], ['Café', 6], ['Postre', 9]],
  };
  let rubro = 'tienda', tipo = 'Boleta', venta = new Map(), emitido = false;
  const demo = $('[data-demo]'), ticket = $('[data-ticket]'), teclas = $('[data-teclas]');
  const n2 = (x) => x.toFixed(2);

  const pintar = () => {
    const lineas = [...venta];
    const total = lineas.reduce((s, [, l]) => s + l.precio * l.n, 0);
    const base = total / 1.18; // IGV 18 % incluido en el precio
    ticket.innerHTML = `
      <b class="cabeza">${tipo.toUpperCase()} ELECTRÓNICA</b>
      <small>Ejemplo · ${rubro === 'tienda' ? 'Mi tienda' : 'Mi restaurante · Mesa 4'}</small>
      ${lineas.length ? lineas.map(([n, l]) => `<span><i>${l.n} × ${n}</i><i>${n2(l.precio * l.n)}</i></span>`).join('') : '<p>Toca un producto para agregarlo.</p>'}
      <span class="raya"><i>Op. gravada</i><i>${n2(base)}</i></span>
      <span><i>IGV 18 %</i><i>${n2(total - base)}</i></span>
      <span class="suma"><i>TOTAL S/</i><i>${n2(total)}</i></span>
      ${emitido ? '<em>Comprobante emitido (ejemplo)</em>' : ''}`;
  };
  const pintarTeclas = () => {
    teclas.innerHTML = carta[rubro].map(([n, p], i) => `<button data-item="${i}">${n}<b>S/ ${n2(p)}</b></button>`).join('');
    demo.classList.toggle('es-restaurante', rubro === 'restaurante');
  };
  const nueva = () => { venta = new Map(); emitido = false; pintar(); };
  const marcar = (atributo, boton) => $$(`[data-${atributo}]`, demo).forEach((b) => b.setAttribute('aria-pressed', b === boton));

  demo.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.rubro) { rubro = b.dataset.rubro; marcar('rubro', b); pintarTeclas(); nueva(); }
    else if (b.dataset.tipo) { tipo = b.dataset.tipo; marcar('tipo', b); emitido = false; pintar(); }
    else if (b.dataset.item) {
      if (emitido) nueva();
      const [nombre, precio] = carta[rubro][+b.dataset.item];
      const l = venta.get(nombre) ?? { precio, n: 0 };
      l.n++;
      venta.set(nombre, l);
      pintar();
    } else if ('vaciar' in b.dataset) nueva();
    else if ('emitir' in b.dataset) {
      if (!venta.size) { avisar('Agrega un producto antes de emitir'); return; }
      emitido = true;
      pintar();
      if (!calma.matches) ticket.animate([{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: 900, easing: 'steps(18, end)' });
    }
  });

  $('[data-equipos]').innerHTML = ['u24', 'combo80', '2d-ala', 'e804'].map(porId).map(tarjeta).join('');
  pintarTeclas();
  // venta inicial para que la demostración no aparezca vacía
  venta.set('Gaseosa 500 ml', { precio: 3.5, n: 2 });
  venta.set('Arroz 1 kg', { precio: 4.8, n: 1 });
  pintar();
  pintarBandeja();
})();
