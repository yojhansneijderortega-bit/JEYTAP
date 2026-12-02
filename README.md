# JEYTAP

Sitio web oficial de JEYTAP: productos QR premium (acrílico, madera y metal) para negocios.

Landing de una sola página construida con **Vite + JavaScript vanilla + GSAP**, sin framework de UI.
Los códigos QR del catálogo se generan en tiempo real con `qrcode`, así que cada placa del sitio
muestra un código real y escaneable.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de producción en dist/
npm run preview  # sirve el build en el puerto 3000
```

## Dónde editar el contenido

| Qué | Archivo |
| --- | --- |
| Número de WhatsApp, horario, Instagram | `src/config.js` |
| Productos, precios, SKU y destino de cada QR | `src/data/products.js` |
| Colores, tipografía y espaciados | `src/styles/tokens.css` |
| Textos de las secciones | `index.html` |

> El número de WhatsApp está como marcador (`573000000000`) en `src/config.js`: cámbialo por el
> número real de JEYTAP para que todos los botones del sitio apunten ahí.

## Estructura

```
index.html                 # markup semántico de todas las secciones
src/main.js                # entrada: fuentes, estilos y arranque de módulos
src/config.js              # configuración de marca y contacto
src/data/products.js       # catálogo
src/lib/                   # utilidades (QR, enlaces de WhatsApp)
src/modules/               # nav, hero, catálogo, reveals, widget y formulario
src/styles/                # tokens, base, layout, componentes y secciones
```

## Notas de despliegue

El proyecto es estático: `npm run build` genera `dist/`, que puede servirse en cualquier hosting
estático (Netlify, Vercel, Cloudflare Pages, S3 + CDN). El enrutamiento es de una sola página con
anclas, así que no requiere reglas de rewrite.
