# Proposal

## Why

Hope quiere ofrecer en la Barquilla el sabor especial de temporada **Navidad** (comercialmente
"Sabor especial – Edición Navidad", sabor Torta Negra), con la foto del cono correspondiente a cada
sirope. El equipo ya subió a Shopify Files las fotos del cono de Navidad con cada sirope aplicado en
`public/torta-negra/principal-sirope-aplicado/{clasico,premium}`.

El armador ya resuelve todo lo funcional desde el change `bases-sabores-armador`: las bases y sabores
especiales son entradas del metaobjeto "Bases y sabores" (`sabor_del_mes`) que el comerciante activa o
pasa a Borrador, se asocian a un producto, tienen fechas opcionales y, para la Barquilla, una foto del
cono por sirope en `imagenes_barquilla`. Hoy existe la entrada `navidad`, pero está en Borrador, sin
producto (si se activara aparecería en Helado Hope, Mixo Hope y Barquilla), sin miniatura y sin fotos.

## What Changes

- Asociar la entrada de Navidad al Barquillo (gid 15447288709372) para que solo la ofrezca el armador
  de la Barquilla. Se reutiliza la entrada `navidad` existente y su handle pasa a `navidad-barquilla`,
  siguiendo la convención por producto (`alegria-barquilla`, `dulce-de-leche-barquilla`).
- Cargar en `imagenes_barquilla` la foto `base` (cono de Navidad sin sirope) y en `siropes` una foto por
  cada sirope de la Barquilla, enlazando cada id de sirope con su archivo de Shopify Files.
- Completar la presentación: nombre "Navidad", subtítulo "Sabor especial · Edición Navidad", tipo
  "Sabor especial", miniatura (o, sin miniatura, la foto `base` como respaldo ya especificado), sin
  fechas de inicio ni de fin.
- Activar la entrada solo cuando estén cargadas la foto `base` y la miniatura. El comerciante la apaga
  y la enciende pasando la entrada entre Borrador y Activo, y puede poner fecha de fin si lo decide.
- Cambio solo de datos de la tienda: no se modifican archivos del tema.

**Bloqueante de datos:** en la carpeta hay 21 de las 22 fotos. Faltan la foto del cono de Navidad
**sin sirope** (`base`) y la de **Buenissimo White** (`buenissimo-blanco`). Sin la `base`, al elegir
Navidad sin sirope el armador caería en el cono clásico, lo que contradice `sabor-del-mes`. La
entrada no se activa hasta tener esa foto.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

Ninguna. El comportamiento pedido ya está especificado y este change solo carga datos, por eso
declara `skip_specs: true` (igual que `barquilla-dulce-de-leche-fotos-sirope`). Cobertura de los
criterios de aceptación con los specs vigentes:

| Criterio de aceptación | Requisito que lo cubre |
|---|---|
| Navidad aparece como sabor especial cuando está activo | `sabor-del-mes` › "Contenido del sabor del mes administrable sin código"; `bases-helado` › "Opciones del selector y su orden" |
| Solo disponible en la Barquilla | `sabor-del-mes` › "Selección del sabor vigente por fechas" (producto asociado) y "Sabor del mes en el armador de la Barquilla" › "Entradas de otros productos" |
| Cada sirope muestra su foto con la base Navidad | `sabor-del-mes` › "Vista previa de la Barquilla con el sabor del mes" y "Fotos de la Barquilla en la entrada del sabor del mes" |
| Miniatura en el selector | `bases-helado` › "Tarjetas visuales de base"; `sabor-del-mes` › "Miniatura del sabor" (respaldo a la foto `base`) |
| El comerciante gestiona la disponibilidad, sin vencimiento automático | `sabor-del-mes` › "Desactivar y reactivar" y "Sabor sin fecha de fin" |
| Sin regresiones en otros sabores y formatos | No se toca el tema; Helado Hope y Mixo Hope filtran por producto y no leen `imagenes_barquilla` |

## Impact

- Tienda `hopesweet.myshopify.com`: metaobjeto `sabor_del_mes` `gid://shopify/Metaobject/669617979644` con
  handle `navidad` (pasa a `navidad-barquilla`). Campos `producto`, `subtitulo_opcion`, `miniatura`,
  `imagenes_barquilla` y estado de publicación. Se modifica con la Admin API (`metaobjectUpdate`).
- Archivos: 21 PNG 1024×1536 ya subidos en Files. Faltan 2 (base y Buenissimo White) que debe
  entregar el equipo de diseño; se suben a la misma carpeta.
- Tema: sin cambios. `snippets/hope-base-options.liquid` ya filtra por producto y estado y expone
  `imagenes_barquilla`; `assets/barquillo-customizer.js` ya elige la foto por sirope, precarga antes
  del cambio y ubica la burbuja "+1".
- Carrito: la línea muestra `Base: Navidad (Sabor especial)` con el mismo precio y variante.
- Escalabilidad: llevar Navidad a Helado Hope o Mixo Hope en el futuro es crear otra entrada asociada
  a ese producto (`navidad`, `navidad-mixo`) con su imagen del vaso, sin código.
