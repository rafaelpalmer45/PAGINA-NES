# NES · Punto de venta y facturación

Página de una sola pantalla larga (HTML, CSS y JavaScript, sin compilación).

```powershell
python -m http.server 5173
```

Luego abre http://localhost:5173

## Páginas

| Página | Contenido |
|---|---|
| `index.html` | Inicio con todas las secciones; su menú abre las páginas |
| `nosotros.html` | Quiénes somos y objetos que empuja el cursor (`js/pulso.js`) |
| `equipos.html` | Vitrina que gira y catálogo (`VITRINA` en `js/efectos.js`, `SERVICIOS` en `js/pagina.js`) |
| `sistema.html` | Tarjetas (`PROYECTOS` en `js/pagina.js`) y planes (en el HTML) |
| `contacto.html` | Asesores de `js/datos.js` |
| `carrito.html` | Productos elegidos y pago (Mercado Pago en posnes.com o WhatsApp) |

El menú se repite en las cinco páginas: si cambia, cámbialo en todas.

- Estilos: `css/estilos.css`
- Efectos (carrusel con scroll, texto por letras, odómetro, botón magnético, imagen al pasar el cursor, vuelo al carrito): `js/efectos.js`
- Productos, precios y asesores: `js/datos.js`
- Carrito, fichas, comparador y ventanas: `js/tienda.js`
- Mascota y adornos 3D: `recursos/render3d.py` (Blender)

«Pagar en línea» abre el pago de la tienda Shopify (posnes.com). El precio que se cobra es el de Shopify.

Imágenes pendientes: ver `PEDIDOS-IMAGENES.md`.

## Equipos: rueda de categorías y escaparate

Al entrar se ve una rueda de categorías que gira con el scroll; al elegir una se abre su escaparate. Los stickers y contómetros tienen su propio apartado. La comparación aparece debajo al marcar «Comparar».

`js/equipos.js` (con `css/equipos.css`) muestra un equipo a la vez y filtra con el submenú. Los equipos y precios salen de `js/datos.js`.
