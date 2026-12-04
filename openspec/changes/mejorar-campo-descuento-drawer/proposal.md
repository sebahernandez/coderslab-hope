# Proposal

## Why

En el cart drawer, el campo "Código de descuento" se ve como un bloque gris oscuro (`#333333`) con texto blanco,
desentonando con el drawer blanco/vino de Hope. La causa: el override de marca de `snippets/cart-drawer.liquid`
re-mapea fondo, texto, bordes y botón primario, pero NO los tokens `--color-input-*`, así que el input hereda los
del esquema `scheme-5` (oscuro). Además los estados interactivos están rotos: en hover el fondo pasa a
`#ffffff0a` (casi transparente sobre blanco) con texto blanco, dejando el texto ilegible, y el anillo de foco usa
`currentcolor` (blanco), invisible sobre el fondo blanco.

## What Changes

- Re-mapear los tokens de input (`--color-input-background`, `--color-input-text`, `--color-input-text-rgb`,
  `--color-input-border`, `--color-input-hover-background`) dentro del override de marca del drawer, con la paleta
  blanco/vino/rosa existente.
- Rediseñar el campo de descuento del drawer: fondo claro, borde rosado suave, texto y placeholder vino, misma
  altura y radio de esquinas que el botón "Aplicar" para que ambos se lean como un solo control.
- Definir estados explícitos y accesibles para el input: reposo, hover, foco (anillo vino visible, solo teclado y
  ratón), y error (borde de error cuando el mensaje de código inválido está visible).
- Definir estados explícitos para el botón "Aplicar": hover (rosa de marca, ya existente), foco visible por teclado
  y activo (presionado).
- Respetar `prefers-reduced-motion` en las transiciones.
- Alcance acotado al cart drawer: la página `/cart` (`sections/main-cart.liquid`), que reusa el mismo snippet, NO
  cambia.

## Capabilities

### New Capabilities

- `carrito-descuento`: apariencia y estados interactivos del formulario de código de descuento dentro del cart
  drawer (input, botón aplicar, error).

### Modified Capabilities

<!-- Ninguna: `carrito-nativo` cubre la integración de alta al carrito, no la UI del drawer. -->

## Impact

- `snippets/cart-drawer.liquid`: ampliar el bloque `{% stylesheet %}` del override de marca (tokens de input y
  reglas de estado scopeadas a `.cart-drawer`).
- Sin cambios en `snippets/cart-discount.liquid` (markup), `assets/cart-discount.js` (lógica) ni en
  `config/settings_data.json` (esquemas de color).
- Sin dependencias nuevas. La página `/cart` y el resto de inputs que usan `scheme-5` no se ven afectados.
