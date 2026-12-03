# Proposal

## Why

La entrada "Dulce de leche" de la Barquilla (`dulce-de-leche-barquilla`) solo tiene la foto del cono
con el sabor solo: `imagenes_barquilla.siropes` está vacío. Por eso, al elegir Dulce de leche y
cualquier sirope, la vista previa sigue mostrando el cono sin sirope. El equipo ya subió a Shopify
Files las 22 fotos del cono de Dulce de leche con cada sirope aplicado, en
`public/dulce-de-leche/principal-sirope-aplicado/{clasicos,premium}`.

## What Changes

- Cargar en `imagenes_barquilla.siropes` de la entrada `dulce-de-leche-barquilla` una foto por cada
  uno de los 22 siropes de la Barquilla (4 clásicos + 18 premium), enlazando cada id de sirope con su
  archivo de Shopify Files.
- Conservar sin cambios la foto `base` actual (cono de Dulce de leche sin sirope).
- Cambio solo de datos de la tienda: no se modifican archivos del tema.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

Ninguna. El comportamiento ya está especificado en `sabor-del-mes` ("Vista previa de la Barquilla
con el sabor del mes" y "Fotos de la Barquilla en la entrada del sabor del mes": cambiar las fotos de
un sabor requiere solo editar la entrada). Este change completa los datos de una entrada, por eso
declara `skip_specs: true`.

## Impact

- Tienda `hopesweet.myshopify.com`: metaobjeto `sabor_del_mes` con handle `dulce-de-leche-barquilla`,
  campo JSON `imagenes_barquilla`. Se modifica con la Admin API (`metaobjectUpdate`).
- Archivos: 22 imágenes PNG 1024×1536 ya subidas en Shopify Files (no se suben ni se mueven).
- Tema: sin cambios. `snippets/hope-base-options.liquid` ya expone el JSON y
  `assets/barquillo-customizer.js` ya elige la foto por sirope y ubica la burbuja "+1".
- Otros productos: Helado Hope y Mixo Hope no usan `imagenes_barquilla`, así que no cambian.
