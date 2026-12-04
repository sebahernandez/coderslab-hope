# Tasks

## 1. Tokens de input en el override de marca

- [x] 1.1 En `snippets/cart-drawer.liquid`, agregar al bloque `.cart-drawer .cart-drawer__dialog` los tokens
  `--color-input-background`, `--color-input-text`, `--color-input-text-rgb`, `--color-input-border` y
  `--color-input-hover-background` con los valores de design.md D1; verificar en DevTools (drawer abierto) que
  `.cart-discount__input` resuelve fondo `#ffffff`, texto `#7a0c3a` y placeholder vino atenuado, sin gris `#333`.

## 2. Estados del input y del botón (solo drawer)

- [x] 2.1 En el mismo `{% stylesheet %}`, agregar reglas `.cart-drawer .cart-discount__input` de reposo (borde ≥1px,
  radio `--style-border-radius-buttons-primary`, transición con `--animation-values`) y hover (borde vino 60 % +
  fondo `--color-input-hover-background`); verificar con Playwright `browser_hover` que el texto escrito sigue
  legible y el borde cambia.
- [x] 2.2 Agregar estado de foco (`:focus`, `:focus-visible`) con borde vino sólido + halo vino 25 % y sin el
  outline blanco global; verificar con Playwright llegando por Tab y por clic que el indicador vino es visible.
- [x] 2.3 Agregar estado de error vía `.cart-discount__content:has(+ .cart-discount__error:not(.hidden))` con borde
  `--color-error` más grueso; verificar aplicando un código inválido (p. ej. `NOEXISTE`) que el borde aparece y
  desaparece al limpiar el error.
- [x] 2.4 Agregar `focus-visible` del botón "Aplicar" con outline `--color-primary` y offset, y `:active` con
  `transform: scale(0.98)`; verificar por Tab el contorno vino y que el hover rosa `#e91e8c` existente se mantiene.
- [x] 2.5 Agregar `@media (prefers-reduced-motion: reduce)` que anule transiciones y el `scale`; verificar con
  Playwright `browser_emulate_media` (`reducedMotion: 'reduce'`) que no hay transición computada.

## 3. Verificación integrada

- [x] 3.1 Con `shopify theme dev` (127.0.0.1:9292), capturar el drawer en escritorio y en 320 px: input y botón con
  la misma altura, sin recortes ni scroll horizontal.
- [x] 3.2 Abrir `/cart` y confirmar que el formulario de descuento no cambió respecto a `develop` antes del cambio.
- [ ] 3.3 Aplicar un código válido y eliminarlo para confirmar que el flujo de `assets/cart-discount.js` (pills,
  re-render del drawer) sigue funcionando y que los estilos persisten tras el morph de la sección.
- [x] 3.4 Ejecutar `shopify theme check` sobre `snippets/cart-drawer.liquid` y resolver hallazgos válidos (reportar
  si la herramienta no está disponible).

## Workflow follow-up

- Commit + push a `develop`; a `main` solo si el usuario lo pide.
- Archivar el cambio con `/opsx:archive` tras la verificación.
