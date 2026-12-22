# NES · Punto de venta y facturación

Página de una sola pantalla larga (HTML, CSS y JavaScript, sin compilación).

```powershell
python -m http.server 5173
```

Luego abre http://localhost:5173

## Partes

| Sección | En `index.html` | Contenido |
|---|---|---|
| Inicio | `#inicio` | Título, mascota 3D y contacto |
| Pulso | `.pulso` | Objetos que el cursor o el dedo empujan (`js/pulso.js`) |
| Videos | `.franja` | 21 clips en `assets/video/` |
| Nosotros | `#nosotros` | Texto que se ilumina al bajar, garantía |
| Equipos | `#equipos`, `#catalogo` | Vitrina (`VITRINA` en `js/efectos.js`) y lista `SERVICIOS` en `js/pagina.js` |
| Sistema | `#sistema`, `#planes` | Lista `PROYECTOS` en `js/pagina.js`; precios y funciones de los planes en `index.html` |

- Estilos: `css/estilos.css`
- Efectos (carrusel con scroll, texto por letras, odómetro, botón magnético, imagen al pasar el cursor, vuelo al carrito): `js/efectos.js`
- Productos, precios y asesores: `js/datos.js`
- Carrito, fichas, comparador y ventanas: `js/tienda.js`
- Mascota y adornos 3D: `recursos/render3d.py` (Blender)

«Pagar en línea» abre el pago de la tienda Shopify (posnes.com). El precio que se cobra es el de Shopify.

Imágenes pendientes: ver `PEDIDOS-IMAGENES.md`.
