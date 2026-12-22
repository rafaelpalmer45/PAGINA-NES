// Submenú de Equipos: cada categoría es una vista propia (equipos.html#impresoras, etc.).
// Sin categoría elegida se ve la página completa: vitrina y catálogo.
(() => {
  const { $, $$, productos, tarjeta, pintarBandeja } = window.NES;
  const CATEGORIAS = {
    impresoras: ['Impresoras térmicas', ['impresoras', 'insumos']],
    pantallas: ['Pantallas All in One', ['pantallas']],
    lectores: ['Lector de códigos', ['lectores']],
    gavetas: ['Gavetas de dinero', ['gavetas']],
    combos: ['Combos', ['combos']],
  };
  const menu = $('.submenu'), vista = $('#vista-cat');
  const resto = $$('.vitrina, .equipos');

  const mostrar = () => {
    const clave = location.hash.slice(1);
    const cat = Object.hasOwn(CATEGORIAS, clave) ? CATEGORIAS[clave] : null;
    $$('a', menu).forEach((a) => {
      if (a.hash === `#${clave}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    menu.classList.toggle('fijo', !!cat);
    vista.hidden = !cat;
    resto.forEach((s) => { s.hidden = !!cat; });
    // la bandeja de comparar solo existe mientras la vista está abierta
    vista.innerHTML = cat ? `<h1 class="titulo">${cat[0]}</h1>
      <div class="rejilla">${productos.filter((p) => cat[1].includes(p.cat)).map(tarjeta).join('')}</div>
      <div class="bandeja" hidden></div>` : '';
    if (cat) pintarBandeja();
    else dispatchEvent(new Event('resize')); // la vitrina vuelve a medirse
  };

  addEventListener('hashchange', () => { mostrar(); scrollTo({ top: 0, behavior: 'instant' }); });
  mostrar();
})();
