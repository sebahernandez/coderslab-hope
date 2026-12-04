# Design

## Context

- El drawer se pinta con `color-{{ settings.drawer_color_scheme }}` = `scheme-5` (fondo `#333333`, input `#333333`,
  texto de input `#ffffffed`, hover `#ffffff0a`). Ver proposal.md — Why.
- `snippets/cart-drawer.liquid` ya tiene un bloque "brand look & feel" que re-mapea tokens bajo
  `.cart-drawer .cart-drawer__dialog` (fondo `#ffffff`, texto `#7a0c3a`, borde `#f0d6e0`, botón primario vino con
  hover `#e91e8c`). No toca `--color-input-*`.
- `snippets/cart-discount.liquid` estiliza `.cart-discount__input` con `--color-input-background`,
  `--color-input-text`, `--color-input-border`, `--style-border-width-inputs` y `--style-border-radius-inputs`; el
  placeholder usa `rgb(var(--color-input-text-rgb) / var(--opacity-subdued-text))`.
- `assets/base.css` aplica `input:hover { background-color: var(--color-input-hover-background) }` y
  `*:focus-visible { outline: … currentcolor }` — con los tokens actuales eso produce texto blanco sobre casi blanco
  y un anillo blanco invisible.
- El mismo snippet se renderiza en `/cart` (`sections/main-cart.liquid`) fuera del drawer.
- El error se muestra quitando `.hidden` de `.cart-discount__error` (hermano siguiente de
  `.cart-discount__content`); no existe `aria-invalid` en el input.

## Goals / Non-Goals

**Goals:**

- Arreglar la causa raíz (tokens de input no re-mapeados) en el mismo lugar donde vive el override de marca.
- Estados hover / focus / focus-visible / active / error explícitos, solo con CSS.

**Non-Goals:**

- Cambiar markup, atributos del input (`autocomplete`, `enterkeyhint`, `aria-invalid`) o `assets/cart-discount.js`.
- Cambiar `config/settings_data.json` o crear un esquema de color nuevo.
- Restyling de los pills de códigos aplicados o del acordeón "Descuento".
- Cambiar `/cart`.

## Decisions

### D1 — Re-mapear tokens `--color-input-*` en el override existente del drawer

Agregar al bloque `.cart-drawer .cart-drawer__dialog` de `snippets/cart-drawer.liquid`:

| Token | Valor |
| --- | --- |
| `--color-input-background` | `#ffffff` |
| `--color-input-text` | `#7a0c3a` |
| `--color-input-text-rgb` | `122 12 58` |
| `--color-input-border` | `rgb(122 12 58 / 0.35)` |
| `--color-input-hover-background` | `#fdf5f8` (rosa muy suave) |

Con esto el placeholder existente queda en vino al 70 % (≈5:1 sobre blanco) sin tocar `cart-discount.liquid`, y el
`input:hover` global deja de producir texto ilegible. Además arregla cualquier otro input futuro dentro del drawer
(p. ej. notas del carrito).

- *Alternativa descartada:* cambiar `drawer_color_scheme` a un esquema claro — afecta al drawer del menú móvil, que
  depende de `scheme-5` (ver archivo `2026-09-30-drawer-movil-productos`).
- *Alternativa descartada:* sobrescribir `background-color`/`color` directamente en `.cart-discount__input` — deja
  los tokens inconsistentes y no corrige el hover global de `base.css`.

### D2 — Reglas de estado scopeadas a `.cart-drawer` en el mismo `{% stylesheet %}`

Selectores bajo `.cart-drawer .cart-discount__*` (especificidad baja y suficiente para ganar a las reglas del
snippet; `/cart` no matchea):

- **Input reposo:** `border-width: 1px` mínimo (si el setting global es 0, el campo seguiría sin contorno), radio =
  `--style-border-radius-buttons-primary` para coincidir con "Aplicar"; `transition` de `border-color`,
  `background-color`, `box-shadow` con `--animation-values`.
- **Input hover:** `border-color: rgb(var(--color-input-text-rgb) / var(--opacity-60))` + fondo
  `--color-input-hover-background`.
- **Input focus (`:focus` y `:focus-visible`):** `outline: none` del global reemplazado por
  `border-color: var(--color-input-text)` + `box-shadow: 0 0 0 2px rgb(var(--color-input-text-rgb) / var(--opacity-25))`.
  Se usa `:focus` (no solo `:focus-visible`) porque en inputs de texto el foco por clic también debe verse; el borde
  vino sólido da el contraste ≥3:1 exigido.
- **Input error:** `.cart-discount__content:has(+ .cart-discount__error:not(.hidden)) .cart-discount__input` →
  `border-color: var(--color-error)` y `box-shadow` de 1px extra (diferencia por grosor, porque `--color-error`
  `#8B0000` es cercano al vino).
- **Botón focus-visible:** `outline: var(--focus-outline-width) solid var(--color-primary)` con
  `outline-offset: var(--focus-outline-offset)` (vino explícito en lugar de `currentcolor`, que sería blanco).
- **Botón active:** `transform: scale(0.98)` (transform, no layout).
- **Altura:** input con `height: 100%` y `align-self: stretch` dentro del flex `.cart-discount__form`, igual que el
  botón; ya comparten el contenedor `.cart-discount__content` de altura fija.
- **Movimiento reducido:** `@media (prefers-reduced-motion: reduce)` → `transition: none` y sin `scale`.

- *Alternativa descartada:* editar el `{% stylesheet %}` de `cart-discount.liquid` — afectaría `/cart` o requeriría
  condicionar por contexto dentro de un snippet compartido.

### D3 — Hover del botón: sin cambios

El hover rosa `#e91e8c` con texto blanco ya viene del override (`--color-primary-button-hover-*`); solo se verifica.

## Risks / Trade-offs

- [Re-mapear `--color-input-*` afecta a todo input dentro del drawer] → Deseado (paleta coherente); verificar
  visualmente cualquier otro input del drawer (notas) si está habilitado.
- [`:has()` no soportado en navegadores muy viejos] → Degradación aceptable: solo se pierde el borde de error; el
  mensaje con `role="alert"` sigue visible y anunciado.
- [El radio de botón primario es un setting del comerciante] → Se reutiliza el token, así que el input sigue la
  elección del comerciante en vez de fijar un valor.
- [Contraste del borde en reposo (vino 35 % ≈2:1)] → El campo se identifica también por el placeholder y el botón
  contiguo; foco y error sí cumplen ≥3:1.

## Migration Plan

Cambio solo de CSS en un snippet. Deploy por la norma del repo (commit + push a `develop`; a `main` solo cuando el
usuario lo pida). Rollback: revertir el commit.
