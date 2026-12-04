# Proposal

## Why

El carrusel del home (sección Slide Hope) cambia de imagen con un desplazamiento horizontal heredado del slideshow de Horizon. Para banners promocionales con texto incrustado, ese barrido se siente brusco: el negocio quiere que el cambio de imagen sea sutil, con un fundido (fade out de la imagen saliente y fade in de la entrante) en lugar del deslizamiento.

## What Changes

- En modo "Slide" con más de una imagen, la transición entre diapositivas pasa a ser un fundido cruzado: la imagen saliente se desvanece mientras la entrante aparece en el mismo lugar, sin movimiento lateral. **BREAKING** (visual): desaparece el deslizamiento horizontal en esta sección.
- La sección deja de usar los snippets `slideshow*` / `slideshow.js` de Horizon en modo "Slide" y pasa a usar un componente propio de fundido, porque el slideshow de Horizon calcula la diapositiva actual y la siguiente por geometría de scroll y no admite apilar las diapositivas.
- Se conservan todos los controles existentes: autoplay con velocidad configurable, botón de pausa/reproducción, paginación (puntos o contador), flechas según el estilo elegido y deslizamiento táctil/arrastre (el gesto dispara el fundido, no un desplazamiento).
- Nuevo ajuste de sección "Duración del fundido" (segundos) para que el comerciante regule qué tan sutil es la transición, con un valor por defecto suave.
- Con `prefers-reduced-motion`, el cambio de imagen es inmediato (sin animación).
- El modo "Fija" y todos los ajustes por bloque (imágenes móvil/escritorio, ancho, altura, encaje, radio, enlace, alt) no cambian.

Supuesto registrado: "fade out / fade in" se interpreta como fundido cruzado (ambas imágenes se animan a la vez), porque un fundido secuencial dejaría ver el fondo entre imágenes y se percibe como un parpadeo, lo contrario de "sutil".

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `slide-hope`: el requisito "Modo fijo o carrusel" cambia la forma de navegar en modo "Slide" (fundido en vez de desplazamiento) y se agregan requisitos para la transición de fundido, su duración configurable, el comportamiento con movimiento reducido y la accesibilidad del carrusel.

## Impact

- `sections/slide-hope.liquid`: markup del modo "Slide", estilos de apilado/fundido, nuevo ajuste en el schema, carga del módulo JS.
- `assets/slide-hope-fade.js` (nuevo): componente `Component` que gestiona diapositiva activa, autoplay, pausa, paginación, flechas, gestos y eventos del editor.
- `locales/en.default.json`: claves de accesibilidad para los controles (anterior, siguiente, pausar, reproducir, ir a la diapositiva N) si no existen ya reutilizables.
- `templates/index.json`: sin cambios obligatorios; el nuevo ajuste toma su valor por defecto.
- Sin impacto en otros usos del slideshow de Horizon (galerías de producto, carruseles de colección).
