# Tasks

## 1. Sección y enlace base (sin JS)

- [x] 1.1 Crear `sections/whatsapp-flotante.liquid` con contrato de sección, schema completo (settings del design §6, `visible_if`, ranges de ≥3 pasos, labels en español) y sin presets; verificar que el JSON del schema es válido (`shopify theme check` sin errores en el archivo).
- [x] 1.2 Renderizar el markup base: normalizar `phone` a dígitos, construir el enlace `https://wa.me/<número>?text=<mensaje url_encode>` (sin `?text=` si el mensaje está vacío), trigger `<a target="_blank" rel="noopener">` con `{% render 'icon', icon: 'whatsapp' %}` (`aria-hidden`), tarjeta y burbuja `hidden`, IDs con `section.id` y salida vacía si `enabled` es false; verificar en el HTML renderizado que `+58 424-794 1115` produce `wa.me/584247941115`.
- [x] 1.3 Añadir la sección a `sections/footer-group.json` (entrada + `order`) con `enabled: true` y el número por defecto; verificar con `shopify theme dev` que el botón aparece en home, producto, colección y carrito, y que sin JS abre WhatsApp directo.

## 2. Estilos y dirección visual

- [x] 2.1 Implementar en el `{% stylesheet %}` el trigger (círculo verde con degradado, sombra en capas, pulso `::after`, hover), etiqueta en píldora solo en escritorio, custom properties `--wa-float-*`, posición fija con propiedades lógicas, `env(safe-area-inset-bottom)`, offsets por dispositivo vía inline custom properties y `z-index: var(--layer-window-overlay)`; verificar con capturas de Playwright a 1280 px y 390 px.
- [x] 2.2 Estilar la tarjeta de chat (cabecera verde con avatar/inicial, estado con punto, cuerpo crema con burbuja con cola, CTA en píldora) y la burbuja de saludo, con animaciones solo de `transform`/`opacity`; verificar visualmente abierta en ambos anchos y que el texto largo envuelve sin desbordar.
- [x] 2.3 Añadir variantes `wa-float--left`, `wa-float--hide-desktop`, `wa-float--hide-mobile` (breakpoint 750px) y el bloque `prefers-reduced-motion: reduce`; verificar cada combinación cambiando settings en el editor y con `browser_emulate_media` de reduced motion.

## 3. Comportamiento interactivo

- [x] 3.1 Crear `assets/whatsapp-flotante.js` (custom element sobre `Component` de `@theme/component`, refs tipadas con JSDoc) y cargarlo con `<script type="module">` desde la sección solo cuando `enabled`; verificar en consola que el elemento se registra una sola vez sin errores.
- [x] 3.2 Implementar abrir/cerrar de la tarjeta en modo `card`: toggle del trigger con `role="button"`/`aria-expanded`/`aria-controls`, botón cerrar, `Escape` con retorno de foco y clic fuera (listener con `AbortController`); en modo `direct` no interceptar; verificar con Playwright teclado (Tab + Enter + Escape) y puntero.
- [x] 3.3 Implementar la burbuja de saludo: aparición tras `greeting_delay`, ocultar al abrir la tarjeta o al cerrarla, recordar el descarte en `sessionStorage` con try/catch; verificar que no reaparece al navegar a otra página y que el botón funciona con storage bloqueado.
- [x] 3.4 Limpiar timers y listeners en `disconnectedCallback` y soportar re-render del editor; verificar cambiando settings en el editor de temas que no se duplican listeners ni burbujas.

## 4. Verificación integrada

- [x] 4.1 Verificar convivencia: el drawer del carrito, el menú móvil, el buscador y el modal de descuento quedan por encima del botón; y en 390 px el botón no tapa el CTA de los armadores de `helado-hope`, `mixo-hope` y `milkshake` (ajustar `offset_mobile` por defecto si choca).
- [x] 4.2 Verificar el enlace final en un dispositivo/emulación móvil y en escritorio: abre la conversación con +58 424 794 1115 y el mensaje predefinido (incluido el emoji).
- [x] 4.3 Ejecutar `shopify theme check` sobre los archivos nuevos/modificados y resolver los hallazgos válidos.
- [x] 4.4 Actualizar la memoria del proyecto (`hope-whatsapp-flotante.md` + índice) con archivos, settings y gotchas encontrados.

## Workflow follow-up

- Commit y push a `develop`; merge a `main` (publica en vivo) solo con confirmación explícita.
- Archivar el cambio tras la verificación.
