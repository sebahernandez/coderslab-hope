# Proposal

## Why

El boletín de Hope, que aparece sobre el footer en todas las páginas, se ve desordenado. El subtítulo va antes del título, el título queda alineado a la izquierda mientras el resto está centrado, el botón de envío es una flecha sin contraste dentro de un campo casi invisible sobre el rosa claro y hay un bloque de encabezado vacío que suma espacio. Además, el ajuste "Tamaño de fuente del título" no hace nada: imprime `style="24"` en lugar de una regla CSS.

## What Changes

- Recomponer el boletín como una tarjeta centrada con esta jerarquía: título → texto de apoyo → formulario. Todo queda alineado al mismo eje.
- Darle al campo de correo contraste propio (fondo sólido y borde visible) y convertir el botón de envío en un botón relleno con el color vino de la marca, integrado dentro de la píldora y con texto visible ("Suscribirme") en escritorio.
- Corregir el ajuste de tamaño de fuente del título para que aplique `font-size` de verdad.
- Agregar al bloque `email-signup` dos ajustes opcionales: texto de apoyo y alineación del contenido. Los ajustes existentes y sus IDs se conservan.
- Eliminar del footer el bloque de texto vacío y el bloque de subtítulo suelto; el subtítulo pasa al nuevo ajuste del bloque.
- Mejorar los estados de éxito y error del formulario para que sean visibles, legibles y estén centrados.
- Adaptación móvil: el formulario ocupa todo el ancho y el botón sigue alcanzable, sin desbordamiento horizontal.

Decisiones asumidas, porque el pedido no fijó una dirección visual. Se pueden revisar antes de implementar:
- Se mantiene el fondo rosa de la sección (`scheme-2`) y la tipografía actual.
- No se agregan imágenes ni ilustraciones nuevas.
- Copy por defecto del botón: "Suscribirme".

## Capabilities

### New Capabilities
- `boletin-hope`: presentación y comportamiento del formulario de suscripción al boletín de Hope (jerarquía, alineación, contraste del campo y botón, estados de éxito/error y adaptación móvil).

### Modified Capabilities
<!-- Ninguna: footer-estructura cubre las columnas del footer, no la franja del boletín. -->

## Impact

- `blocks/email-signup.liquid`: marcado, `{% stylesheet %}` y schema (2 ajustes nuevos, corrección del tamaño de fuente). También lo usa `templates/password.json`, que tiene que seguir viéndose bien.
- `sections/footer-group.json`: sección `section_UQAVzq` (orden de bloques y ajustes del bloque `email_signup_GfLLyk`). El editor de Shopify puede sobrescribir este archivo, así que hay que hacer `git fetch` y rebase antes del push.
- `locales/es.json` / `locales/en.default.json`: clave para el texto por defecto del botón, si hace falta.
- Sin cambios en apps, JavaScript ni el envío del formulario (`form 'customer'` sigue igual).
