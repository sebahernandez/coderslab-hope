# Tasks

## 1. Schema y marcado de la sección

- [x] 1.1 Agregar el ajuste `range` `fade_duration` (0.4–2 s, step 0.1, default 0.8, `visible_if` modo "Slide") al schema de `sections/slide-hope.liquid`; verificar que el JSON es válido y que el ajuste aparece solo en modo "Slide" en el editor.
- [x] 1.2 Reemplazar en modo "Slide" con más de una diapositiva el uso de `slideshow` / `slideshow-slide` / `slideshow-controls` por el marcado `<slide-hope-fade>`: diapositivas con `ref="slides[]"`, la primera activa y el resto con `inert` + `aria-hidden="true"`, y `--sh-fade-duration` inline; verificar en el HTML renderizado que solo la primera diapositiva es enfocable.
- [x] 1.3 Renderizar los controles en Liquid según ajustes: botón pausa/reproducir solo con autoplay, puntos o contador según `slideshow_controls_style`, flechas según `icons_style` (ninguna con `none`), con nombres accesibles de las claves `accessibility.*` existentes; verificar que cada combinación de ajustes produce los controles esperados.
- [x] 1.4 Mantener el render estático (sin componente ni controles) en modo "Fija" y en modo "Slide" con una sola diapositiva; verificar ambos casos en la vista previa.
- [x] 1.5 Actualizar el contrato de la sección (comentario inicial) para describir el carrusel por fundido; verificar que ya no menciona la reutilización de `slideshow.js`.

## 2. Estilos de apilado y fundido

- [x] 2.1 En el `{% stylesheet %}` de la sección, apilar las diapositivas con grid (`grid-area: 1 / 1`), ocultar las inactivas con `opacity: 0` + `visibility: hidden` y aplicar la transición de `opacity` con `var(--sh-fade-duration)`, entrante encima; verificar visualmente que no se ve el fondo entre imágenes ni cambia la altura de la sección.
- [x] 2.2 Desactivar la transición bajo `prefers-reduced-motion: reduce`; verificar emulando la preferencia en Playwright que el cambio es instantáneo.
- [x] 2.3 Estilar puntos, contador, botón de pausa y flechas sobre la imagen replicando la apariencia actual con tokens del tema y propiedades lógicas; verificar en escritorio y a 390 px que no hay desplazamiento horizontal ni solapamiento con el radio.

## 3. Componente `slide-hope-fade`

- [x] 3.1 Crear `assets/slide-hope-fade.js` extendiendo `Component` de `@theme/component` con JSDoc de refs y `select(index)` en bucle que alterna estado activo, `inert`, `aria-hidden`, `aria-current` de los puntos y texto del contador; verificar navegando con puntos y flechas que el índice y el bucle (último → primero) son correctos.
- [x] 3.2 Implementar autoplay con `setTimeout` reprogramado, botón pausa/reproducir con estado accesible y pausas por `pointerenter`, `focusin` y `visibilitychange`; verificar que la pausa manual persiste al sacar el puntero.
- [x] 3.3 Implementar gesto de deslizamiento con Pointer Events (umbral ~40 px, dominante horizontal, `touch-action: pan-y`) y supresión del click tras arrastre, más flechas de teclado con foco interno; verificar en Playwright móvil que el swipe cambia la diapositiva y el scroll vertical de la página sigue funcionando.
- [x] 3.4 Manejar `shopify:block:select` / `shopify:block:deselect` y la limpieza (`AbortController`, `clearTimeout`) en `disconnectedCallback`, re-sincronizando en `updatedCallback`; verificar en el editor que seleccionar un bloque muestra su diapositiva sin avanzar y que re-renderizar la sección no duplica intervalos.
- [x] 3.5 Cargar el módulo con `<script type="module">` en la sección solo cuando el componente se renderiza; verificar en la pestaña de red que no se carga en modo "Fija" ni con una sola diapositiva.

## 4. Verificación integrada

- [x] 4.1 Ejecutar Theme Check sobre `sections/slide-hope.liquid` y `assets/slide-hope-fade.js` y resolver hallazgos válidos.
- [x] 4.2 Recorrer el home en `shopify theme dev` con Playwright (escritorio y 390 px): autoplay con fundido de 0,8 s, salto por punto 1 → 3 sin pasar por 2, bucle, swipe, pausa, foco solo en la diapositiva visible, primera imagen eager; registrar capturas de un fundido a mitad de transición.
- [x] 4.3 Actualizar la memoria `hope-slide-hope` con el nuevo componente de fundido y el motivo por el que no se reutiliza el slideshow de Horizon.

## Workflow follow-up

- Commit y push a `develop`; pasar a `main` solo con confirmación explícita del usuario (publica en vivo).
- Archivar el cambio tras la verificación y sincronizar la spec `slide-hope`.
