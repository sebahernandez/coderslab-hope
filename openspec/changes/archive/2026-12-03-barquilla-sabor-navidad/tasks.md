# Tasks

## 1. Prerrequisitos y respaldo

- [x] 1.1 Confirmar que el equipo subió a `public/torta-negra/` (o `principal-sirope-aplicado/`) la foto del cono de Navidad sin sirope, y a `.../premium` la de Buenissimo White. Verificar con la Admin API `--version unstable` que existen y están en estado `READY` (1 `MediaImage` fuera de `clasico`/`premium`, y 4 + 18 = 22 dentro).
- [x] 1.2 Respaldar en el scratchpad la entrada `navidad` (`gid://shopify/Metaobject/669617979644`) completa: handle, campos y estado. Verificar que el archivo tiene `status: DRAFT`, `producto: null` e `imagenes_barquilla: null`.

## 2. Preparar los datos

- [x] 2.1 Escribir el script en el scratchpad (design.md, decisiones 2, 3, 5 y 8): lista las carpetas de `torta-negra`, quita `barquilla-`, el sufijo `_<uuid>` y la extensión, aplica el mapa de ids, y arma `{ "base": url, "siropes": { id: url } }` con `image.url` + `&width=1000`. Verificar que falla si un id del metafield `custom.opciones_customizador` del Barquillo queda sin foto, si sobra un archivo o si no hay exactamente una foto `base`.
- [x] 2.2 Ejecutar el script y comprobar cada url con una petición HEAD. Verificar que las claves de `siropes` son exactamente los 22 ids del metafield y que todas las urls (22 + `base`) responden 200.

## 3. Aplicar en la tienda (sin publicar)

- [x] 3.1 Ejecutar `metaobjectUpdate` sobre `gid://shopify/Metaobject/669617979644` con `shopify store execute --store hopesweet.myshopify.com --allow-mutations`: `handle` `navidad-barquilla`, `producto` = `gid://shopify/Product/15447288709372`, `nombre` "Navidad", `subtitulo_opcion` "Sabor especial · Edición Navidad", `tipo` "Sabor especial", `orden` 3, `miniatura` = gid de la `MediaImage` de la foto `base`, `imagenes_barquilla` = JSON generado, sin fechas, estado `DRAFT`. Verificar que `userErrors` viene vacío y que una nueva lectura devuelve esos valores y sigue en `DRAFT`.

## 4. Publicar y verificar en vivo

- [x] 4.1 Pedir confirmación al usuario y entonces publicar con otro `metaobjectUpdate` que solo cambia `capabilities.publishable.status` a `ACTIVE`. Verificar que una lectura devuelve `ACTIVE`.
- [x] 4.2 En hopeheladeria.com/products/barquillo verificar que "Navidad" aparece después de Alegría y Dulce de leche, con la miniatura del cono y el subtítulo "Sabor especial · Edición Navidad". Elegir Navidad sin sirope y verificar que `#product-preview` muestra la foto `base` (no el cono clásico).
- [x] 4.3 Recorrer con Playwright los 22 siropes con Navidad, esperando a que cambie el `src` de `#product-preview`. Verificar que cada uno muestra su archivo `barquilla-<nombre>_<uuid>.png`, que ninguno muestra "Imagen no disponible en este momento" y que la burbuja "+1" queda pegada a la derecha del cono. Deseleccionar el sirope y verificar que vuelve la foto `base`.
- [x] 4.4 Con Navidad y Nutella, añadir al carrito. Verificar que la línea tiene `Base: Navidad (Sabor especial)` y `Sirope: Nutella ★`, a $2.50 y con la misma variante que con "Griego clásico".
- [x] 4.5 Comprobar que no hay regresiones: en /products/helado-hope y /products/mixo-hope Navidad no aparece; en la Barquilla, Alegría y Dulce de leche con Nutella y "Griego clásico" con Nutella siguen mostrando su foto. Pulsar "Reiniciar" con Navidad elegida y verificar que vuelve a "Griego clásico" y al cono clásico.
- [x] 4.6 Pasar la entrada a `DRAFT` y verificar que Navidad desaparece de la Barquilla. Volver a `ACTIVE` y verificar que reaparece.

## 5. Documentación

- [x] 5.1 Actualizar la memoria `hope-barquillo` con la entrada `navidad-barquilla` (gid, carpetas `torta-negra`, sufijo `_<uuid>` de los archivos, foto `base` y cómo apagar o encender el sabor). Verificar que la línea quedó en el archivo de memoria.

## Workflow follow-up

- Archivar el change cuando la verificación en vivo quede aprobada.
