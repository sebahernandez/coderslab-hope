# Tasks

## 1. Publicar el inset del navbar

- [x] 1.1 En `sections/header.liquid`, emitir `--hope-nav-inset-inline` (con isla de vidrio y sin `transparent`: margin-inline + padding-inline si `custom_spacing`, si no `var(--padding-xl)`) y `--hope-nav-inset-inline-mobile` (`glass_float_margin` + `--padding-sm`) en `:root`; verificar con `getComputedStyle(document.documentElement)` que valen `20px` y el cálculo móvil esperado.

## 2. Consumir el inset en el footer

- [x] 2.1 Confirmar en el DOM renderizado la clase del bloque divisor dentro de `footer .section-content-wrapper`; verificar inspeccionando el HTML local.
- [x] 2.2 En el `{% stylesheet %}` de `sections/footer.liquid`, aplicar `padding-inline: var(--hope-nav-inset-inline, 0px)` (≥750 px) y `var(--hope-nav-inset-inline-mobile, 0px)` (<750 px) a los hijos de `.section-content-wrapper` excepto el divisor; verificar que el divisor conserva su ancho.

## 3. Verificación

- [x] 3.1 Con Playwright contra `shopify theme dev`, a 1440 px medir `getBoundingClientRect()` del logo del navbar vs. logo del footer y del borde derecho del contenido; diferencia ≤2 px.
- [x] 3.2 A 390 px, medir el borde izquierdo del contenido del navbar vs. del footer (≤2 px) y confirmar `document.documentElement.scrollWidth === innerWidth`.
- [x] 3.3 Cambiar temporalmente el padding lateral del header a 32 px en el JSON local y confirmar que el footer se mueve igual; revertir el cambio.
- [x] 3.4 Ejecutar `shopify theme check` sobre los dos archivos y resolver hallazgos válidos.

## Workflow follow-up

- Commit + push a `develop`; merge a `main` solo con confirmación explícita (publica en vivo).
- Archivar el cambio tras la verificación.
