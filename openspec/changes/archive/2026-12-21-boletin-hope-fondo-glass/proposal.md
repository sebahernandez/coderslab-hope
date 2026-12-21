# Proposal

## Why

El Boletín de Hope hoy es una franja de color plano (scheme-boletin) sobre el footer. El negocio quiere una presentación más atractiva y de marca: una fotografía de fondo (palmeras al atardecer) con una tarjeta translúcida tipo "vidrio esmerilado" al centro, tal como muestra la imagen de referencia (`assets/4.png`). La sección genérica actual solo admite una imagen de fondo (sin variante móvil) y los colores del formulario dependen del esquema de color, así que no se puede lograr ni ajustar ese diseño desde el editor.

## What Changes

- Nueva sección dedicada al boletín con imagen de fondo independiente para escritorio y para móvil (cada una cae en la otra si falta), punto focal, superposición opcional y alto mínimo configurable por breakpoint.
- Tarjeta central con efecto vidrio (desenfoque de fondo, relleno translúcido, borde sutil y esquinas redondeadas), con ancho, desenfoque, opacidad, radio, borde y relleno editables.
- Contenido por bloques editables: título, texto de apoyo y formulario de correo. Cada bloque expone sus textos, tamaño, mayúsculas/espaciado y colores propios (texto, fondo del campo, texto del campo, fondo y texto del botón).
- El formulario mantiene el envío nativo de Shopify (`form 'customer'`, tag newsletter), los mensajes de éxito/error y la accesibilidad del boletín actual.
- La imagen adjunta (`assets/3.png`) se sube a Archivos de Shopify y queda asignada como fondo de escritorio y de móvil en la configuración guardada.
- En `sections/footer-group.json` la sección `section_UQAVzq` se reemplaza por una instancia de la nueva sección, en la misma posición. **BREAKING** (solo para la configuración guardada del boletín en el footer): los ajustes de esa instancia de `section` + `email-signup` dejan de aplicar; se migran a mano a la nueva sección. El bloque `email-signup` y la página de contraseña no cambian.

## Capabilities

### New Capabilities

_(ninguna)_

### Modified Capabilities

- `boletin-hope`: se agrega la presentación con imagen de fondo por breakpoint y tarjeta vidrio; los colores y textos del boletín pasan a ser editables por bloque; el requisito de contraste del campo y botón se ajusta al nuevo fondo fotográfico.

## Impact

- Código: nueva `sections/boletin-hope.liquid` (markup, `{% stylesheet %}`, schema con bloques locales); `sections/footer-group.json`; `locales/en.default.schema.json` (y `es.schema.json` si existe) para etiquetas del schema.
- Contenido: un archivo de imagen nuevo en Archivos de Shopify (subida vía Admin API `fileCreate`).
- Sin cambios en `blocks/email-signup.liquid` ni en `templates/password.json`.
- Riesgo visual: la imagen adjunta mide 1300×326 px; en pantallas anchas (>1300 px) y en móvil (recorte vertical) se ampliará y perderá nitidez. Se recomienda que el negocio suba versiones de mayor resolución / un recorte vertical para móvil desde el editor.
- Rendimiento: el fondo es contenido secundario bajo el pliegue → carga diferida (`loading="lazy"`) y `backdrop-filter` limitado a la tarjeta.
