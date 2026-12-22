# NES · Web de equipos de punto de venta y sistema de facturación

Sitio estático (HTML, CSS y JavaScript, sin instalación ni compilación).

## Verlo en tu computadora

```powershell
python -m http.server 5173
```

Luego abre http://localhost:5173

## Secciones

| Sección | Página | Estilos | Lógica |
|---|---|---|---|
| Inicio | `index.html` | `css/inicio.css` | — |
| Equipos | `equipos.html` | `css/equipos.css` | `js/equipos.js` |
| Sistema | `sistema.html` | `css/sistema.css` | `js/sistema.js` |
| Nosotros | `nosotros.html` | `css/nosotros.css` | — |

Compartido: `css/base.css` (colores, cabecera, pie, fichas) y `js/comun.js` (menú, carrito, asesores, comparador).

## Cambios frecuentes

Todo está en `js/datos.js`:

- **Precios y productos:** lista `productos`.
- **Asesores y WhatsApp:** lista `asesores`; `numeroPedidos` recibe los pedidos del carrito.
- **Equipos de la rueda:** lista `RUEDA` al inicio de `js/equipos.js`.

## Compras

«Pagar en línea» abre el pago de la tienda Shopify (posnes.com) con los productos del carrito. Usa el `vid` (ID de variante) de cada producto. El precio que se cobra es el de Shopify: si cambias uno aquí, cámbialo también allá.

## Skills de diseño usadas

No se suben al repo (son de terceros). Para instalarlas, copia las carpetas de skills de cada proyecto en `.claude/skills/`:

- https://github.com/emilkowalski/skills
- https://github.com/pbakaus/impeccable
- https://github.com/leonxlnx/taste-skill
- https://www.framer.com/skills/motion
