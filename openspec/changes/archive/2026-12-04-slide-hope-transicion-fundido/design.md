# Design

## Context

`sections/slide-hope.liquid` en modo "Slide" envuelve cada bloque con `snippets/slideshow-slide.liquid` y renderiza `snippets/slideshow.liquid` + `slideshow-controls`, que montan el custom element `slideshow-component` de `assets/slideshow.js`. Ese componente está acoplado al desplazamiento horizontal:

- `select()` delega en `Scroller.to()` (`assets/scrolling.js`), que fuerza `behavior: 'smooth'` en `scrollTo`; el CSS no puede convertirlo en fundido.
- `nextIndex` / `previousIndex` dependen de `visibleSlides`, calculado por geometría (`getVisibleElements` en `assets/utilities.js`). Si las diapositivas se apilan en la misma celda, todas cuentan como visibles y "siguiente" salta N posiciones.
- `aria-hidden` de la diapositiva saliente solo se actualiza al terminar un scroll (`#updateVisibleSlides` en `onScrollEnd`); sin scroll nunca se limpia.
- `slideshow-slide` usa `content-visibility: hidden` en las no activas, lo que impediría pintarlas durante un fundido.

Conclusión: el fundido no se puede obtener con CSS sobre el slideshow de Horizon sin parchear internos.

## Goals / Non-Goals

**Goals:**
- Fundido cruzado controlado por CSS (`opacity` + `transition`) con duración configurable.
- Paridad funcional con lo actual: autoplay, pausa, puntos/contador, flechas, gestos, bucle, editor de temas.
- Cero cambios en `assets/slideshow.js`, `assets/scrolling.js` y los snippets `slideshow*` compartidos.

**Non-Goals:**
- Ofrecer un selector "Deslizar / Fundido": la sección pasa a fundido únicamente.
- Texto o botones superpuestos sobre la imagen (siguen incrustados en la imagen).
- Cambiar el modo "Fija" o los ajustes por bloque.

## Decisions

### 1. Componente propio `slide-hope-fade` en lugar de reutilizar `slideshow-component`

Nuevo `assets/slide-hope-fade.js` que extiende `Component` de `@theme/component` y se registra como `<slide-hope-fade>`. Solo lo usa esta sección.

Alternativas descartadas:
- **CSS con scroll-driven animations** (contra-traslación con `view-timeline` + opacidad): conserva Horizon intacto, pero la duración queda atada a la velocidad del smooth scroll del navegador (no configurable), Firefox cae al deslizamiento y obliga a anular `content-visibility`. No cumple "duración configurable".
- **Parchear la instancia de Horizon** (sombrear el getter `visibleSlides` y gestionar `aria-hidden` desde fuera): depende de detalles privados de `slideshow.js`; frágil ante cualquier ajuste del tema.

### 2. Apilado con CSS grid y fundido por atributo

- Contenedor de diapositivas `display: grid`; cada diapositiva en `grid-area: 1 / 1`. La celda toma la altura de la diapositiva más alta, así la sección no salta de altura (mismo comportamiento que hoy con el flex de Horizon).
- Diapositiva inactiva: `opacity: 0; visibility: hidden` + atributo `inert`. Activa: `opacity: 1; visibility: visible`. `transition: opacity var(--sh-fade-duration) ease-in-out, visibility 0s linear var(--sh-fade-duration)` en la saliente (la visibilidad se oculta al final) y `visibility 0s` inmediato en la entrante.
- La entrante se pinta encima (`z-index: 1`) mientras ambas animan: fundido cruzado sin ver el fondo.
- `--sh-fade-duration` se inyecta inline desde el nuevo ajuste `fade_duration`.
- `@media (prefers-reduced-motion: reduce)`: `transition: none`.

Alternativa descartada: fundido secuencial (salida y luego entrada) — deja ver el fondo y duplica el tiempo percibido; ver supuesto en `proposal.md`.

### 3. Marcado server-side del estado inicial (mejora progresiva)

Liquid renderiza la primera diapositiva activa y las demás inactivas con `inert`, y los controles en el HTML. Sin JS se ve la diapositiva 1 completa y su enlace funciona. El JS solo cambia el índice activo.

### 4. Responsabilidades del componente

- Refs: `slides[]`, `dots[]` (opcional), `counter` (opcional), `previous` / `next` (opcionales según `icons_style`), `playToggle` (solo con autoplay).
- `select(index)`: normaliza en bucle (último → primero), alterna atributo activo / `inert` / `aria-hidden`, actualiza `aria-current` del punto y el texto del contador.
- Autoplay: `setTimeout` reprogramado tras cada selección (evita acumular intervalos). Pausa en `pointerenter`, `focusin`, `visibilitychange` oculto y pausa manual; la pausa manual tiene prioridad sobre las reanudaciones automáticas.
- Gestos: Pointer Events sobre el contenedor; cambia de diapositiva si el delta horizontal supera ~40 px y domina sobre el vertical; `touch-action: pan-y` para no bloquear el scroll de la página. Se suprime el click de un enlace si hubo arrastre.
- Teclado: flechas izquierda/derecha cuando el foco está dentro del carrusel.
- Editor: `shopify:block:select` → seleccionar la diapositiva del bloque y pausar; `shopify:block:deselect` → reanudar si corresponde.
- Limpieza: `AbortController` para listeners y `clearTimeout` en `disconnectedCallback`; `updatedCallback` re-sincroniza tras re-render de sección.

### 5. Controles y textos

Se reutilizan las claves existentes de `locales/en.default.json` bajo `accessibility`: `slideshow_previous`, `slideshow_next`, `slideshow_pause`, `slideshow_play`, `slide_status`. Los iconos de flechas salen de los snippets de iconos ya usados por `slideshow-arrows` según `icons_style`. La estética de puntos/pausa replica la actual (puntos pequeños centrados sobre la imagen, botón de pausa a la izquierda).

### 6. Carga del módulo

`<script type="module" src="{{ 'slide-hope-fade.js' | asset_url }}">` dentro de la sección, solo cuando `mode == 'slide'` y hay más de una diapositiva, siguiendo el patrón de `collection-showcase` y `modal-descuento`. No requiere entrada en el import map porque ningún otro módulo lo importa. Con una sola diapositiva en modo "Slide" se renderiza el frame estático sin componente.

### 7. Nuevo ajuste de schema

`range` `fade_duration`: min 0.4, max 2, step 0.1, unidad `s`, default 0.8, `visible_if` modo "Slide". 16 pasos (cumple el mínimo de 3 que exige la sincronización con GitHub y el máximo de 101).

## Risks / Trade-offs

- [Se pierde la reutilización del slideshow de Horizon y su mantenimiento upstream] → El componente es pequeño, acotado a esta sección y documentado con `{% doc %}`/JSDoc.
- [Todas las imágenes quedan en el DOM apiladas; las `lazy` pueden descargarse antes por estar en el viewport] → Solo afecta a la sección del home con pocas diapositivas; la primera mantiene `eager` + `fetchpriority="high"` para el LCP.
- [Diapositivas de alturas muy distintas dejan espacio vacío bajo las más bajas] → Mismo comportamiento que hoy; se documenta y se alinea cada frame arriba.
- [El cambio visual afecta al home en vivo] → Validar en `shopify theme dev` y en `develop` antes de pedir confirmación para `main`.

## Migration Plan

1. Implementar en `develop` y verificar con Playwright contra `shopify theme dev` (escritorio y 390 px, autoplay, puntos, flechas, swipe, movimiento reducido, editor).
2. Push a `develop`; pasar a `main` solo con confirmación explícita (publica en vivo).
3. Rollback: revertir el commit; el ajuste `fade_duration` guardado en `templates/index.json` queda huérfano e inofensivo.
