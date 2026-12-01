# Proposal

## Why

Tres requisitos de las specs principales tienen descripciones de más de 500 caracteres, porque juntan
varias conductas en un solo párrafo. Por eso `openspec validate --specs --strict` falla en
`productos-catalogo` y `texto-imagen`, y un requisito largo es más difícil de revisar y de cubrir con
escenarios.

## What Changes

- Dividir cada requisito largo en un requisito principal de una sola conducta (mismo título, todos sus
  escenarios intactos) y requisitos nuevos para las conductas que salen de la descripción, cada uno con
  su escenario.
- **Sin cambio de significado:** cada regla existente se conserva con la misma redacción o una
  equivalente. No se agrega, quita ni relaja ninguna conducta.
- Sin cambios en el tema, la tienda ni los datos. Es solo documentación.

Requisitos afectados:
- `productos-catalogo` › "Milkshake como combos por tamaño" (999 caracteres): se separan los precios,
  el tamaño obligatorio y preseleccionado, y el caso sin opción "Tamaño".
- `productos-catalogo` › "Selector de tamaño con tarjeta de precio" (1324 caracteres): se separan la
  estructura de la tarjeta, sus estilos y estados, y el origen del precio.
- `texto-imagen` › "Alineación horizontal de la imagen reducida" (590 caracteres): se separa la regla
  de "Hacia el borde exterior".

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities
- `productos-catalogo`: dos requisitos se acortan a una sola conducta y sus reglas restantes pasan a
  requisitos propios.
- `texto-imagen`: un requisito se acorta a una sola conducta y la regla del borde exterior pasa a un
  requisito propio.

## Impact

- Solo `openspec/specs/productos-catalogo/spec.md` y `openspec/specs/texto-imagen/spec.md`, al
  archivar.
- Sin impacto en código, tienda ni pedidos.
- Después del archivo, `openspec validate --specs --strict` pasa en las 22 specs.
