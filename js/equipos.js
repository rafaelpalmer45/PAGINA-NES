// Submenú de Equipos: cada categoría es una vista propia (equipos.html#impresoras, etc.).
// Sin categoría elegida se ve la página completa: vitrina y catálogo.
(() => {
  const { $, $$, productos, tarjeta, pintarBandeja, montarAnillo } = window.NES;
  const CATEGORIAS = {
    impresoras: ['Impresoras térmicas', ['impresoras', 'insumos']],
    pantallas: ['Pantallas All in One', ['pantallas']],
    lectores: ['Lector de códigos', ['lectores']],
    gavetas: ['Gavetas de dinero', ['gavetas']],
    combos: ['Combos', ['combos']],
  };
  const menu = $('.submenu'), vista = $('#vista-cat');
  const resto = $$('.vitrina, .equipos');

  let quitarAnillo = null;

  const mostrar = () => {
    const clave = location.hash.slice(1);
    const cat = Object.hasOwn(CATEGORIAS, clave) ? CATEGORIAS[clave] : null;
    $$('a', menu).forEach((a) => {
      if (a.hash === `#${clave}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    menu.classList.toggle('fijo', !!cat);
    quitarAnillo?.();
    quitarAnillo = null;
    vista.hidden = !cat;
    resto.forEach((s) => { s.hidden = !!cat; });
    if (!cat) {
      vista.innerHTML = '';
      dispatchEvent(new Event('resize')); // la vitrina vuelve a medirse
      return;
    }
    const lista = productos.filter((p) => cat[1].includes(p.cat));
    // la bandeja de comparar solo existe mientras la vista está abierta
    vista.innerHTML = `<div class="anillo"></div>
      <div class="todos"><h2 class="titulo">Todos los modelos</h2>
      <div class="rejilla">${lista.map(tarjeta).join('')}</div>
      <div class="bandeja" hidden></div></div>`;
    $('.submenu a[aria-current]').scrollIntoView({ block: 'nearest', inline: 'center' });
    quitarAnillo = montarAnillo($('.anillo', vista), cat[0], lista, clave);
    pintarBandeja();
  };

  addEventListener('hashchange', () => { scrollTo({ top: 0, behavior: 'instant' }); mostrar(); });
  mostrar();
})();
