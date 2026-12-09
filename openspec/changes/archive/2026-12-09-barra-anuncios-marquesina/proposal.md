# Proposal

## Why

La barra de anuncios de Hope muestra un único texto fijo ("Haz tu pedido online, entrega en todo Tucacas.
aquí") cuyo enlace "aquí" no deja ver a qué número se escribe. Una marquesina en movimiento capta más la
atención y mostrar el número completo de WhatsApp da confianza y permite copiarlo o llamarlo directamente.

## What Changes

- La sección `header-announcements` gana un modo **marquesina**: el texto de los anuncios se desplaza de
  forma suave y continua de derecha a izquierda, repetido, con los anuncios separados por ` | `, en bucle
  infinito.
- Nuevo ajuste de sección **Animación** con dos opciones: `En movimiento` (por defecto) y `Estático`. En
  modo estático se conserva el comportamiento actual (texto centrado; deslizador con flechas si hay varios
  anuncios).
- Nuevo ajuste de sección **Velocidad de la marquesina** (rango, visible solo en modo en movimiento). La
  velocidad percibida es la misma en móvil y escritorio y no depende del largo del texto.
- La marquesina se pausa al pasar el puntero o al enfocar un enlace dentro de ella, y queda estática con
  `prefers-reduced-motion: reduce`.
- El contenido del anuncio actual cambia: en lugar del enlace "aquí" se muestra el número completo de
  WhatsApp (`+58 424 794 1115`) enlazado a WhatsApp.
- El ajuste existente `speed` (segundos entre anuncios del deslizador) se mantiene y solo se muestra en
  modo estático.

## Capabilities

### New Capabilities

- `barra-anuncios`: comportamiento de la barra de anuncios del encabezado: modo marquesina o estático,
  velocidad configurable, separador entre anuncios, bucle infinito, accesibilidad del movimiento y
  adaptación a móvil/escritorio.

### Modified Capabilities

<!-- Ninguna: no hay spec previa de la barra de anuncios; encabezado-apariencia cubre solo la barra principal. -->

## Impact

- `sections/header-announcements.liquid`: marcado, CSS y schema (nuevos ajustes `animation_mode` y
  `marquee_speed`, `visible_if` en `speed`).
- `blocks/_announcement.liquid`: variante de renderizado en línea para la marquesina.
- `locales/en.default.schema.json` y `locales/es.schema.json`: etiquetas de los nuevos ajustes.
- `sections/header-group.json`: texto del anuncio con el número de WhatsApp y valores de los nuevos
  ajustes.
- `assets/announcement-bar.js`: sin cambios; solo se carga en modo estático con varios anuncios.
- `assets/marquee.js`: se reutiliza el `<marquee-component>` de Horizon con dos extensiones
  retrocompatibles (velocidad en px/s opcional y clones inertes para accesibilidad).
- Sin dependencias nuevas. Animación con CSS `transform`.
