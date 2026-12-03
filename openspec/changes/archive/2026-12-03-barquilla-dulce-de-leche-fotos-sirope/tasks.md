# Tasks

## 1. Preparar los datos

- [x] 1.1 Respaldar en el scratchpad el valor actual de `imagenes_barquilla` de `dulce-de-leche-barquilla`. Verificar que el archivo contiene la `base` `Barquilla-dulce-de-leche.webp` y `siropes: {}`.
- [x] 1.2 Consultar con la Admin API `--version unstable` los archivos de las carpetas `clasicos` (Directory/47083713888508) y `premium` (Directory/47083715985660). Verificar que aparecen 4 + 18 = 22 `MediaImage` en estado listo.
- [x] 1.3 Generar el JSON nuevo con el mapa de design.md (decisión 1): `base` sin cambios y `siropes` con las urls `image.url` + `&width=1000`. Verificar con el script que las claves de `siropes` son exactamente los 22 ids de `custom.opciones_customizador` del Barquillo, sin faltantes ni sobrantes.

## 2. Aplicar en la tienda

- [x] 2.1 Ejecutar `metaobjectUpdate` sobre `dulce-de-leche-barquilla` con `shopify store execute --store hopesweet.myshopify.com --allow-mutations`. Verificar que `userErrors` viene vacío y que una nueva lectura del campo devuelve el JSON generado.

## 3. Verificar en vivo

- [x] 3.1 En hopeheladeria.com/products/barquillo elegir "Dulce de leche" y probar un clásico (Arequipe) y un premium (Nutella). Verificar que `#product-preview` muestra `barquilla-arequipe.png` / `barquilla-nutella.png`, que la burbuja "+1" queda pegada a la derecha del cono y que el precio premium es $2.50.
- [x] 3.2 Recorrer los 22 siropes con Dulce de leche (Playwright). Verificar que ninguno cae en la foto `base` y que ninguno muestra "Imagen no disponible en este momento". Deseleccionar el sirope y verificar que vuelve la foto `base`.
- [x] 3.3 Volver a "Griego clásico" con Nutella. Verificar que se muestra la foto del cono clásico con Nutella (sin regresión).
- [x] 3.4 Actualizar la memoria `hope-barquillo` con la fuente de las fotos de Dulce de leche (carpetas de Files y mapa de ids irregulares). Verificar que la línea quedó en el archivo de memoria.

## Workflow follow-up

- Archivar el change cuando la verificación en vivo quede aprobada.
