// Catálogo NES. Precios en soles: posnes.com (22/12/2026) y el catálogo POS NES 2026, que manda si difieren.
// Para cambiar un precio o agregar un equipo, edita solo este archivo.
// "vid" es el ID de variante de Shopify: con él funciona "Pagar en línea".
// Los equipos con vid "cat-…" vienen del catálogo y aún no están en Shopify: se piden por WhatsApp.
window.NES = (() => {
  const img = (n) => `assets/img/productos/${n}.webp?v=3`;
  const p = (id, cat, nombre, resumen, imgs, variantes, specs) =>
    ({ id, cat, nombre, resumen, imgs: imgs.map(img), variantes: variantes.map(([vid, nombre, precio]) => ({ vid, nombre, precio })), specs });
  const L = 'lector', I = 'impresora-termica';
  const lecturaComun = { 'Material': 'ABS + PC', 'Ancho de escaneo': '5 a 30 cm', 'Compatible': 'Windows y Android' };
  const combo = 'Lectora alámbrica 1D y gaveta de 4 compartimientos';

  const productos = [
    p('u24', 'pantallas', 'Pantalla All in One U24', 'Caja, inventario y reportes en una sola pantalla táctil de 23.8".',
      ['pantalla-all-in-one-u24-1', 'pantalla-all-in-one-u24-2'], [[42026604003415, '', 2299]],
      { 'Pantalla': '23.8" Full HD táctil', 'Procesador': 'Intel Core i5-4460 3.00 GHz', 'Memoria': '8 GB RAM', 'Disco': 'SSD 256 GB', 'Puertos': '6 USB, HDMI, VGA, LAN, audio', 'Red': 'WiFi 6', 'Sistema': 'Windows 10' }),

    p('h61', 'pantallas', 'Pantalla All in One H61', 'Computadora táctil de 18" con teclado y mouse.',
      ['cat-pantalla-h61'], [['cat-h61', '', 1799]],
      { 'Pantalla': '18" Full HD táctil', 'Procesador': 'Intel Core i5-2330 2.20 GHz', 'Memoria': '8 GB RAM', 'Disco': 'SSD 128 GB', 'Puertos': '6 USB, HDMI', 'Red': 'WiFi 6', 'Sistema': 'Windows 10' }),
    p('m16', 'pantallas', 'PC táctil M16 con ticketera', 'Dos pantallas táctiles e impresora de 80 mm en un solo cuerpo.',
      ['cat-pos-m16'], [['cat-m16', '', 2699]],
      { 'Pantalla': '15.6" y 11.6" táctiles', 'Procesador': 'Intel Core i5 2.50 GHz', 'Memoria': '8 GB RAM', 'Disco': 'SSD 256 GB', 'Impresora': '80 mm, corte automático', 'Puertos': '4 USB, RS232, VGA, LAN, HDMI', 'Red': 'WiFi 6, Bluetooth 4.0', 'Sistema': 'Windows 10 Pro' }),
    p('a1', 'pantallas', 'Terminal POS NES A1', 'Terminal táctil con impresora de 80 mm incorporada.',
      ['cat-pos-a1'], [['cat-a1', '', 2499]],
      { 'Pantalla': '11.6" táctil', 'Memoria': '4 GB RAM', 'Disco': '128 GB', 'Impresora': '80 mm incorporada', 'Puertos': '4 USB, HDMI, LAN, 2 COM, RJ45', 'Sistema': 'Windows 10' }),

    p('e804', 'impresoras', 'Impresora E804 80 mm', 'Ticketera de corte automático para cajas con mucho movimiento.',
      [`${I}-neabit-max-80mm-corte-automatico-1`, `${I}-neabit-max-80mm-corte-automatico-2`], [[40612692262999, '', 299]],
      { 'Papel': '80 mm', 'Velocidad': '220 mm/s', 'Corte': 'Automático', 'Conectividad': 'USB', 'Resolución': '203 dpi', 'Gaveta': 'Puerto RJ11', 'Compatible': 'Windows y Android' }),
    p('e804-red', 'impresoras', 'Impresora E804 80 mm con red', 'La E804 con USB, Bluetooth, WiFi y LAN.',
      ['cat-e804-red'], [['cat-e804-red', '', 429]],
      { 'Papel': '80 mm', 'Velocidad': '220 mm/s', 'Corte': 'Automático', 'Conectividad': 'USB, Bluetooth, WiFi, LAN', 'Gaveta': 'Puerto RJ11' }),
    p('230u', 'impresoras', 'Impresora NES 230U 80 mm', 'Ticketera rápida de corte automático, por cable USB.',
      ['cat-nes-230'], [['cat-230u', '', 299]],
      { 'Papel': '80 mm', 'Velocidad': '230 mm/s', 'Corte': 'Automático', 'Conectividad': 'USB', 'Gaveta': 'Puerto RJ11' }),
    p('230ul', 'impresoras', 'Impresora NES 230UL 80 mm', 'Ticketera rápida con USB y red LAN.',
      ['cat-nes-230'], [['cat-230ul', '', 349]],
      { 'Papel': '80 mm', 'Velocidad': '230 mm/s', 'Corte': 'Automático', 'Conectividad': 'USB + LAN', 'Gaveta': 'Puerto RJ11' }),
    p('230b', 'impresoras', 'Impresora NES 230B 80 mm', 'Ticketera rápida con USB, Bluetooth y LAN.',
      ['cat-nes-230'], [['cat-230b', '', 429]],
      { 'Papel': '80 mm', 'Velocidad': '230 mm/s', 'Corte': 'Automático', 'Conectividad': 'USB + Bluetooth + LAN', 'Gaveta': 'Puerto RJ11' }),
    p('hq480b', 'impresoras', 'Impresora dual HQ480B 100 mm', 'Tickets y etiquetas anchas, ideal para envíos y almacén.',
      [`${I}-bluetooth-dual-de-58mm-hl-2200-copia-1`, `${I}-bluetooth-dual-de-58mm-hl-2200-copia-2`], [[41941811888215, 'Negro', 499], [41941811855447, 'Blanco', 599]],
      { 'Papel': 'Hasta 120 mm, ticket y sticker', 'Velocidad': '6 pulgadas/s', 'Conectividad': 'USB + Bluetooth', 'Resolución': '203 dpi', 'Gaveta': 'Puerto RJ11', 'Compatible': 'Windows y Android' }),
    p('hl80', 'impresoras', 'Impresora dual HL80', 'Ticket y sticker en 80 mm, con conexión por cable o Bluetooth.',
      ['impresora-de-tickets-nes-58mm-1', 'impresora-de-tickets-nes-58mm-2'], [[41933834354775, 'Blanco', 499]],
      { 'Papel': 'Hasta 80 mm, ticket y sticker', 'Velocidad': '180 mm/s', 'Conectividad': 'USB + Bluetooth', 'Resolución': '203 dpi', 'Compatible': 'Windows y Android' }),
    p('hl2200', 'impresoras', 'Impresora dual HL-2200 58 mm', 'Tickets y stickers de 58 mm con Bluetooth.',
      [`${I}-bluetooth-dual-hq201-58mm-copia-1`, `${I}-bluetooth-dual-hq201-58mm-copia-2`], [[41935566405719, '', 319]],
      { 'Papel': '58 mm, ticket y sticker', 'Velocidad': '76 mm/s', 'Conectividad': 'USB + Bluetooth', 'Resolución': '203 dpi', 'Compatible': 'Windows y Android' }),
    p('netum', 'impresoras', 'Impresora Bluetooth Netum 58 mm', 'Ticketera inalámbrica con batería, para vender en cualquier parte.',
      [`${I}-nes-58mm-copia-1`], [[41933925843031, '', 199]],
      { 'Papel': '58 mm', 'Velocidad': '90 mm/s', 'Corte': 'Manual', 'Conectividad': 'Bluetooth 4.0 + USB', 'Batería': '7.4 V 1480 mAh', 'Resolución': '203 dpi', 'Compatible': 'Windows y Android' }),
    p('t58', 'impresoras', 'Impresora térmica NES 58 mm', 'La ticketera de entrada para empezar a imprimir comprobantes.',
      [`${I}-nes-230-80mm-copia-1`], [[41933920763991, '', 199]],
      { 'Papel': '58 mm', 'Velocidad': '90 mm/s', 'Corte': 'Manual', 'Resolución': '203 dpi', 'Gaveta': 'Puerto RJ11', 'Compatible': 'Windows' }),
    p('hq201', 'impresoras', 'Impresora portátil HQ201 58 mm', 'Portátil y dual: ticket y sticker desde el celular.',
      [`${I}-impresora-dual-hq201-58mm-1`, `${I}-impresora-dual-hq201-58mm-2`], [[41934661386327, '', 199]],
      { 'Papel': '58 mm, ticket y sticker', 'Velocidad': '70 mm/s', 'Conectividad': 'USB + Bluetooth', 'Resolución': '203 dpi', 'Compatible': 'Windows y Android' }),

    p('portatil-80', 'impresoras', 'Impresora portátil 80 mm', 'Ticket y sticker de 80 mm con batería, para llevar.',
      ['cat-portatil-80'], [['cat-portatil-80', '', 349]],
      { 'Papel': 'Hasta 80 mm, ticket y sticker', 'Velocidad': '100 mm/s', 'Conectividad': 'USB + Bluetooth', 'Resolución': '203 dpi', 'Batería': '7.4 V 2200 mAh' }),

    p('2d-ina', 'lectores', 'Lector inalámbrico 2D', 'Lee códigos de barras y QR sin cable.',
      [`${L}-inalambrico-li1-li2-copia-1-1`], [[43934516052055, '', 199]],
      { 'Lee': '1D y QR (2D)', 'Conexión': 'Inalámbrica, receptor USB', 'Distancia': '10 a 520 mm', ...lecturaComun }),
    p('2d-ala', 'lectores', 'Lector alámbrico 2D', 'Códigos de barras y QR, se conecta y funciona.',
      [`${L}-alambrico-l1-l2-copia-2-1`, `${L}-alambrico-l1-l2-copia-2-2`], [[43934506451031, '', 129]],
      { 'Lee': '1D y QR (2D)', 'Conexión': 'USB, cable de 1 m', ...lecturaComun }),
    p('2d-mesa', 'lectores', 'Lector 2D alámbrico de mostrador', 'Lectura a manos libres: solo pasa el producto.',
      [`${L}-de-codigos-1d-2d-inalambrico-n-60-copia-1`], [[41941878767703, '', 269]],
      { 'Lee': '1D y QR (2D)', 'Conexión': 'USB', 'Distancia': '10 a 520 mm', ...lecturaComun }),
    p('1d-ina', 'lectores', 'Lector inalámbrico 1D', 'Escáner láser sin cable para códigos de barras.',
      [`${L}-de-codigos-alambrico-nes-l1-1`], [[40612691279959, '', 169]],
      { 'Lee': '1D (barras)', 'Conexión': 'Inalámbrica, receptor USB', 'Distancia': '10 a 520 mm', ...lecturaComun }),
    p('1d-ala', 'lectores', 'Lector alámbrico 1D', 'El escáner de mostrador más económico.',
      [`${L}-inalambrico-li1-li2-copia-1`], [[41941862514775, '', 109]],
      { 'Lee': '1D (barras)', 'Conexión': 'USB, cable de 1 m', ...lecturaComun }),
    p('anillo', 'lectores', 'Anillo lector inalámbrico 1D', 'Escanea con las manos libres, en almacén o reparto.',
      [`${L}-alambrico-l1-l2-copia-1-1`], [[42458653425751, '', 299]],
      { 'Lee': '1D (barras)', 'Conexión': '2.4G, Bluetooth y cable USB', 'Batería': '360 mAh, hasta 12 h', 'Compatible': 'Windows, Android e iOS' }),

    p('l5', 'lectores', 'Lector L5 de mostrador', 'Lee códigos de barras y QR a manos libres.',
      ['cat-lector-l5'], [['cat-l5', '', 299]],
      { 'Lee': '1D y QR (2D)', 'Conexión': 'USB', 'Distancia': '10 a 520 mm', ...lecturaComun }),
    p('l6', 'lectores', 'Lector L6 de mostrador', 'Lector plano a manos libres para barras y QR.',
      ['cat-lector-l6'], [['cat-l6', '', 299]],
      { 'Lee': '1D y QR (2D)', 'Conexión': 'USB', 'Distancia': '10 a 520 mm', ...lecturaComun }),
    p('n60', 'lectores', 'Lector inalámbrico N-60', 'Lector de bolsillo con tres modos de conexión.',
      ['cat-lector-n60'], [['cat-n60', '', 249]],
      { 'Lee': '1D y QR (2D)', 'Conexión': '2.4G, Bluetooth y cable USB', 'Batería': '1100 mAh, hasta 12 h', 'Compatible': 'Windows, Android e iOS' }),

    p('cash5b', 'gavetas', 'Gaveta CASH 5B', 'Cinco tipos de billete y ocho de monedas, con apertura automática.',
      ['gaveta-de-dinero-5-billetes-y-8-monedas-1'], [[39837429301335, '', 229]],
      { 'Billetes': '5 espacios', 'Monedas': '8 tipos', 'Medidas': '42 × 41 × 10 cm', 'Apertura': 'Electrónica y manual' }),
    p('cash4b', 'gavetas', 'Gaveta CASH 4B', 'Compacta y resistente, se abre al imprimir.',
      ['gaveta-de-dinero-4-billetes-y-5-monedas-1', 'gaveta-de-dinero-4-billetes-y-5-monedas-2'], [[39837428449367, '', 199]],
      { 'Billetes': '4 espacios', 'Monedas': '8 tipos', 'Apertura': 'Electrónica y manual' }),
    p('portatil', 'gavetas', 'Gaveta de dinero portátil', 'Caja con llave para ferias y puestos.',
      ['gaveta-de-dinero-cash-5b-copia-1', 'gaveta-de-dinero-cash-5b-copia-2'], [[43935746392151, '', 129]],
      { 'Billetes': '4 espacios', 'Monedas': '5 espacios', 'Material': 'Acero inoxidable', 'Apertura': 'Manual con llave' }),

    p('combo-dual', 'combos', 'Combo Dual 80 mm', 'Impresora dual de tickets y stickers, lectora y gaveta.',
      ['combo-dual-de-80mm-1'], [[41942267625559, '', 779]],
      { 'Impresora': 'Dual 80 mm, 180 mm/s', 'Conectividad': 'USB + Bluetooth', 'Incluye': combo }),
    p('combo80', 'combos', 'Combo 80 mm', 'Impresora con corte automático, lectora y gaveta.',
      ['combo-80mm-1'], [[41942267134039, '', 599]],
      { 'Impresora': '80 mm, 220 mm/s, corte automático', 'Conectividad': 'USB', 'Incluye': combo }),
    p('combo58', 'combos', 'Combo 58 mm', 'Lo esencial para abrir caja hoy mismo.',
      ['pantalla-all-in-one-tactil-t18-copia-1'], [[41942242099287, '', 489]],
      { 'Impresora': '58 mm, 90 mm/s, corte manual', 'Conectividad': 'USB + Bluetooth', 'Incluye': combo }),

    p('rollo80', 'insumos', 'Rollo térmico 80 × 80 mm', 'Papel térmico que imprime sin tinta.',
      ['lector-de-codigos-alambrico-nes-l1-copia-1', 'lector-de-codigos-alambrico-nes-l1-copia-2'],
      [[41933846216791, 'Unidad', 9], [41933848903767, 'Caja x20', 150]], { 'Medida': '80 × 80 mm' }),
    p('rollo58', 'insumos', 'Rollo térmico 58 mm', 'Papel térmico que imprime sin tinta.',
      ['rollo-papel-termico-contometro-58mm-x-80mm-1', 'rollo-papel-termico-contometro-58mm-x-80mm-2'],
      [[41933892976727, 'Unidad', 6], [41933893009495, 'Caja x10', 50]], { 'Medida': '58 × 50 mm' }),
  ];

  return {
    productos,
    categorias: [['impresoras', 'Impresoras térmicas'], ['gavetas', 'Gavetas de dinero'], ['lectores', 'Lectores de códigos'], ['pantallas', 'Pantallas'], ['combos', 'Combos'], ['insumos', 'Rollos']],
    tienda: 'https://posnes.com',
    numeroPedidos: '51934008859',
    asesores: [
      { nombre: 'Daniel', rol: 'Ventas', tel: '51997356685' },
      { nombre: 'Elvis', rol: 'Ventas', tel: '51934008859' },
      { nombre: 'Jessica', rol: 'Ventas', tel: '51934506669' },
      { nombre: 'Carlos', rol: 'Ventas', tel: '51933291027' },
      { nombre: 'Ing. Erick', rol: 'Soporte técnico', tel: '51905431286' },
    ],
    redes: [['Facebook', 'https://www.facebook.com/NeaBit'], ['Instagram', 'https://www.instagram.com/neabit.electronic.store'], ['TikTok', 'https://www.tiktok.com/@nes_store_'], ['YouTube', 'https://www.youtube.com/@NeabitElectronicStore']],
  };
})();
