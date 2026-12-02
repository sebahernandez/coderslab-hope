# Design

## Context

- Header y footer usan `section--page-width`, así que comparten el mismo borde exterior (en la captura, x≈70→1510 a 1440 px).
- En escritorio, la isla de vidrio del navbar (`.header--glass`, con `custom_spacing`) aplica `padding-inline: var(--header-custom-padding-inline)` (setting `padding-inline`, hoy 20 px) a `.header__columns`, con `margin-inline: var(--header-custom-margin-inline)` (hoy 0).
- En móvil (`max-width: 749px`) la isla aplica `margin-inline: var(--glass-float-margin, 12px)` y `padding-inline: var(--padding-sm)` (0.7rem).
- Esas variables se emiten inline sobre el componente del header, así que el footer (otra sección del grupo) no puede leerlas ni leer `section.settings` del header.
- El footer (`sections/footer.liquid`) tiene, dentro de `.section-content-wrapper`, tres bloques: la fila de columnas (group), un divisor y `footer-utilities` (políticas).

## Goals / Non-Goals

**Goals:**
- Una sola fuente de verdad para el inset lateral: los settings del encabezado.
- Alinear fila de columnas y políticas; divisor intacto a ancho de isla.

**Non-Goals:**
- No se cambia el orden ni el grid de columnas del footer.
- No se agregan settings nuevos de schema.
- No se tocan los JSON de grupo (datos guardados del comerciante).

## Decisions

1. **El header publica el inset en `:root`.** En `sections/header.liquid`, dentro de un `{% style %}`, se emite `:root { --hope-nav-inset-inline: <margin-inline + padding-inline>px; --hope-nav-inset-inline-mobile: calc(<glass_float_margin>px + var(--padding-sm)); }` solo con `enable_glass_header` y sin `transparent`. En escritorio el inset es `margin-inline + padding-inline` si `custom_spacing` está activo; si no, `var(--padding-xl)`, que es el padding real de `.header__column--left/right` en la isla (hallazgo del apply: `custom_spacing` está en `false` en la tienda).
   - Alternativa descartada: duplicar un setting de padding en el footer → dos fuentes de verdad que se desincronizan al editar el header.
   - Alternativa descartada: hardcodear 20 px en el footer → rompe el escenario de cambio de padding.
2. **El footer consume con fallback 0.** En el `{% stylesheet %}` del footer: `padding-inline: var(--hope-nav-inset-inline, 0px)` en escritorio y `var(--hope-nav-inset-inline-mobile, 0px)` bajo 750 px, aplicado a los hijos directos de `.section-content-wrapper` excepto el divisor (selector `> :not(<clase del divisor>)`, a confirmar en el DOM renderizado). Sin variables → comportamiento actual.
3. **Móvil resta el margen de página.** Hallazgo del apply: en móvil la isla del navbar ignora `--page-margin` (arranca a 12 px del viewport) mientras el footer lo conserva (16 px). El footer usa `max(0, inset-móvil − --page-margin)` para el contenido y `min(0, --hope-navbar-gutter-mobile − --page-margin)` como margen negativo del divisor, que así llega al borde de la isla.
4. **Breakpoint 750 px**, el mismo que usa el header para cambiar entre isla de escritorio y móvil, para que ambos cambien a la vez.

## Risks / Trade-offs

- [Header transparente (`transparent`) en alguna plantilla anula la isla] → la variable se emite solo con `transparent == blank`, igual que el resto del estilo de vidrio; el footer cae a inset 0.
- [Columna de pagos left-aligned no llega al borde derecho] → el requisito mide el área de contenido; el contenido interno de cada columna mantiene su alineación actual.
- [`box-sizing` del grid con padding] → verificar con Playwright que no aparezca scroll horizontal a 390 px.

## Migration Plan

Commit en `develop` → verificación en el tema de desarrollo → merge a `main` solo con confirmación (publica en vivo). Rollback: revertir el commit.
