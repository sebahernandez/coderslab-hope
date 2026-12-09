# Tasks

## 1. Extender `marquee-component`

- [x] 1.1 En `assets/marquee.js`, soportar `data-speed-pps`: con el atributo, `#calculateSpeed()` devuelve `anchoDeContent / pps` (mínimo 1 s); sin él, conserva la fórmula de `data-speed-factor`. Verificar leyendo el diff que la rama sin atributo queda idéntica.
- [x] 1.2 En `assets/marquee.js`, marcar con `aria-hidden="true"` e `inert` las repeticiones de `#addRepeatedItems()` y la copia de `#duplicateContent()`, dejando accesible solo el primer `marquee__repeated-items`. Verificar en el navegador que el árbol de accesibilidad expone una sola copia.

## 2. Bloque `_announcement` en línea

- [x] 2.1 En `blocks/_announcement.liquid`, añadir la rama `section.settings.animation_mode == 'marquee'` que renderiza `announcement-marquee__item` (texto + separador `|` con `aria-hidden`), con `{{ block.shopify_attributes }}`, tipografía por bloque y enlace en línea si hay `block.settings.link`; la rama estática queda sin cambios. Actualizar el `{% doc %}`/comentario del bloque y verificar con `shopify theme check` sin errores nuevos.
- [x] 2.2 Añadir al `{% stylesheet %}` del bloque los estilos de ítem y separador (`white-space: nowrap`, `padding-inline` con tokens del tema, propiedades lógicas). Verificar en preview que el texto se ve como "A | A | …".

## 3. Sección `header-announcements`

- [x] 3.1 Añadir al schema `animation_mode` (`marquee`|`static`, defecto `marquee`) y `marquee_speed` (1–10, defecto 5, `visible_if` marquee); agregar `visible_if` estático a `speed` sin cambiar su ID. Agregar las etiquetas en `locales/en.default.schema.json` y `locales/es.schema.json`. Verificar JSON válido y que el editor muestra/oculta los ajustes al cambiar el modo.
- [x] 3.2 Implementar la rama marquesina: cargar `marquee.js` solo en ese modo, renderizar `<marquee-component class="announcement-marquee" data-speed-pps="{{ marquee_speed | times: 12 }}">` con `wrapper`/`content`/`marquee__repeated-items` y un único `{% content_for 'blocks' %}`; la rama estática conserva el marcado y la carga de `announcement-bar.js` actuales. Verificar con `shopify theme check`.
- [x] 3.3 Añadir en el `{% stylesheet %}` de la sección las reglas `.announcement-marquee` (overflow, `min-width: 0`, wrapper `fit-content`, keyframes propios con `transform`, `mask-image` lateral, pausa en `:focus-within`, sin animación con `prefers-reduced-motion: reduce`). Verificar en preview que no hay scroll horizontal a 320 px.
- [x] 3.4 Actualizar el comentario de contrato de la sección describiendo ambos modos. Verificar leyendo el archivo.

## 4. Contenido guardado

- [x] 4.1 En `sections/header-group.json`, cambiar el texto del bloque `announcement_whatsapp` a `Haz tu pedido online, entrega en todo Tucacas. <a href="https://wa.me/584247941115" target="_blank" title="WhatsApp">+58 424 794 1115</a>` y añadir `animation_mode: "marquee"` y `marquee_speed: 5` a los settings. Verificar JSON válido y que el número se ve enlazado en preview.

## 5. Verificación integrada

- [x] 5.1 Con `shopify theme dev` y Playwright: a 375 px y 1440 px medir el desplazamiento del track en 2 s y confirmar px/s equivalentes (±10 %); a 2560 px confirmar que no aparecen huecos durante dos ciclos completos.
- [x] 5.2 Verificar pausa en hover y al tabular al enlace de WhatsApp (el foco pasa una sola vez), y que con `reducedMotion: 'reduce'` el texto queda quieto.
  - Avance 2026-12-09 (harness local con `marquee.js`/`component.js`/CSS reales, sin render Liquid): 60 px/s a 320, 375, 1440 y 2560 px; sin huecos (el wrapper siempre excede el borde derecho); copias `inert` + `aria-hidden`; el enlace recibe foco una vez; pausa en foco y hover, reanuda al salir; `reduce` → sin animación; sin scroll horizontal. Falta confirmarlo en `shopify theme dev` (la sesión de tienda del CLI venció: 401).
  - Confirmado en `shopify theme dev` (home, producto, colección): ~60 px/s de 320 a 2560 px, sin huecos, un solo foco de Tab con pausa, pausa en hover, `reduce` sin animación. Corregido en el camino: `content_for 'blocks'` duplicado (capturado una vez) y especificidad CSS frente a la regla compilada de `sections/marquee.liquid`.
- [x] 5.3 Cambiar a `Estático` (con 1 y 3 anuncios en el editor o con un template temporal no commiteado) y confirmar que se ve como antes: centrado, flechas y autoplay con varios anuncios.
- [x] 5.4 Confirmar que el encabezado "glass" sigue mostrando la barra encima en home, producto y colección, y que `shopify theme check` no reporta errores nuevos.

## Workflow follow-up

- Commit y push a `develop`; merge a `main` solo cuando el usuario lo pida (`git fetch` + rebase antes).
- Archivar el cambio con `/opsx:archive` tras verificar en vivo.
