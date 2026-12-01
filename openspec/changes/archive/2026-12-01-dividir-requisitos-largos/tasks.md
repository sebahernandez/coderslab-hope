# Tasks

## 1. Revisión de equivalencia

- [x] 1.1 Comparar "Milkshake como combos por tamaño" de `openspec/specs/productos-catalogo/spec.md` con el delta: cada regla de la descripción original (opciones y 9 variantes, precios desde variantes y vigentes, sin "Desde", orden de pasos y metafield de combos, tamaño obligatorio y preseleccionado en servidor y JS, reinicio a "Pequeño", caso sin opción "Tamaño") aparece en el requisito modificado o en uno ADDED, y los 3 escenarios originales siguen intactos. Verificar con una lista regla por regla sin faltantes.
- [x] 1.2 Comparar "Selector de tamaño con tarjeta de precio" con el delta: alcance (todos los armadores con tamaños), paso numerado, grilla de 3 columnas, botón por tamaño, precio partido arriba, nombre con divisoria, colores neutros y del elegido, sin check, 44px, precio desde la variante renderizado en servidor y actualizado por JS, referencia canónica y regla del armador dedicado; los 2 escenarios originales intactos. Verificar con una lista regla por regla sin faltantes.
- [x] 1.3 Comparar "Alineación horizontal de la imagen reducida" con el delta: los 4 valores, ubicación en columna y en marco con "Contener", propiedades lógicas, default centro, y la equivalencia de "Hacia el borde exterior" (final a la derecha, inicio a la izquierda, centro en móvil) en el requisito ADDED; los 6 escenarios originales intactos. Verificar con una lista regla por regla sin faltantes.

## 2. Validación

- [x] 2.1 Correr `openspec validate dividir-requisitos-largos --strict` y verificar que el change es válido sin advertencias.

## Workflow follow-up

- Archivar con `/opsx:archive dividir-requisitos-largos` (sync a las specs principales) y verificar que `openspec validate --specs --strict` pasa en las 22 specs.
