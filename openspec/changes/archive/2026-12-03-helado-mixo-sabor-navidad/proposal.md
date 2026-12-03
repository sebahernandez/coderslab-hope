# Proposal

## Why

El sabor especial **Navidad** (Torta Negra) ya estaba disponible en la Barquilla (change archivado
`2026-12-03-barquilla-sabor-navidad`). Hope pidió ofrecerlo también como base en los armadores de
Helado Hope y Mixo Hope. Este change documenta, de forma retroactiva, ese trabajo, que se hizo y se
verificó en vivo el 2026-12-03.

## What Changes

- Nueva entrada `navidad` del metaobjeto "Bases y sabores" (`sabor_del_mes`), asociada a Helado Hope
  (`gid://shopify/Product/9116101411068`).
- Nueva entrada `navidad-mixo`, asociada a Mixo Hope (`gid://shopify/Product/9454592786684`).
- Ambas: nombre "Navidad", subtítulo "Sabor especial · Edición Navidad", tipo "Sabor especial",
  orden 3, sin fechas, `imagen_vaso` y `miniatura` con la foto propia de cada armador.
- Dos imágenes nuevas en Shopify Files, carpeta `public/bases`: `helado-hope-navidad.png` (vaso Hope)
  y `mixo-navidad-crema.png` (lata Mixo solo con capas de crema en tonos de marrón, sin sólidos).
- No hacen falta fotos por sirope: en estos armadores el sirope se muestra como burbuja "+1" y no
  cambia la foto de la base.
- Cambio solo de datos de la tienda: no se modifican archivos del tema.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

Ninguna. El comportamiento ya está especificado en `sabor-del-mes` (entradas administrables, selección
por producto y estado, Activo/Borrador) y `bases-helado` (opciones del selector, tarjetas, vista previa
según la base, línea del carrito con `Base: <nombre> (Sabor especial)`). Por eso el change declara
`skip_specs: true`.

## Impact

- Tienda `hopesweet.myshopify.com`: metaobjetos `gid://shopify/Metaobject/670786715900` (`navidad`) y
  `gid://shopify/Metaobject/670786748668` (`navidad-mixo`), ambos en estado `ACTIVE`.
- Archivos: `gid://shopify/MediaImage/47084748275964` (1228×1281) y
  `gid://shopify/MediaImage/47084817383676` (1024×1536, `mixo-navidad-crema.png`). La primera versión
  de Mixo (`MediaImage/47084749259004`, `mixo-navidad.png`, con trozos de torta y granola) quedó en
  Files sin uso.
- Tema: sin cambios. `snippets/hope-base-options.liquid` filtra por producto y estado, y
  `assets/hope-customizer-v2.js` usa la imagen del vaso de la base elegida.
- Barquilla: sin cambios; sigue usando su entrada `navidad-barquilla`.
