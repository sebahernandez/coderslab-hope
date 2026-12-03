# Tasks

Trabajo hecho y verificado el 2026-12-03 antes de documentar el change. Cada tarea indica su
evidencia.

## 1. Imágenes

- [x] 1.1 Generar con Higgsfield (Seedream 5.5) la foto de Navidad para Helado Hope a partir de `helado-hope-dulce-de-leche.webp` y `barquilla-navidad.png`. Evidencia: mismo vaso, logo y contorno opaco que la referencia (x 0.176–0.83, y 0.016–0.979 vs. 0.176–0.835, 0.016–0.976).
- [x] 1.2 Generar la foto de Navidad para Mixo Hope a partir de `mixo-dulce-de-leche.webp` y `barquilla-navidad.png`. Evidencia: misma lata y logo, contorno x 0.081–0.912, y 0.024–0.981 vs. 0.078–0.912, 0.022–0.984.
- [x] 1.3 Redimensionar a 1228×1281 y 1024×1536 y subir a Files `public/bases`. Evidencia: `MediaImage/47084748275964` (`helado-hope-navidad.png`) y `MediaImage/47084749259004` (`mixo-navidad.png`) en estado `READY`.
- [x] 1.4 A pedido de Hope, rehacer la imagen de Mixo solo con capas de crema en tonos de marrón, sin elementos sólidos, editando la versión de 1.2. Evidencia: `MediaImage/47084817383676` (`mixo-navidad-crema.png`, 1024×1536) en estado `READY`, contorno x 0.081–0.912, y 0.024–0.981 (igual que 1.2), sin trozos de torta, granola ni salsa.

## 2. Entradas en la tienda

- [x] 2.1 Crear con `metaobjectCreate` las entradas `navidad` (Helado Hope) y `navidad-mixo` (Mixo Hope) en `DRAFT`: nombre "Navidad", subtítulo "Sabor especial · Edición Navidad", tipo "Sabor especial", orden 3, `imagen_vaso` = `miniatura` = su imagen, sin fechas. Evidencia: `userErrors` vacío; `Metaobject/670786715900` y `Metaobject/670786748668`.
- [x] 2.2 Con confirmación del usuario, publicar ambas (`ACTIVE`). Evidencia: `metaobjectUpdate` sin errores y estado `ACTIVE`.
- [x] 2.3 Apuntar `imagen_vaso` y `miniatura` de `navidad-mixo` a `mixo-navidad-crema.png`. Evidencia: `metaobjectUpdate` sin errores; la entrada sigue `ACTIVE` con `MediaImage/47084817383676` en ambos campos.

## 3. Verificación en vivo

- [x] 3.1 En el HTML de hopeheladeria.com, cada producto lista solo su Navidad. Evidencia: helado-hope → `mo-navidad`, mixo-hope → `mo-navidad-mixo`, barquillo → `mo-navidad-barquilla`.
- [x] 3.2 Con Playwright, en Helado Hope y Mixo Hope, Navidad aparece 5.ª (después de Alegría y Dulce de leche) con su miniatura y subtítulo, y al elegirla la vista previa muestra su imagen sin error. Evidencia: `#product-preview` = `helado-hope-navidad.png` / `mixo-navidad-crema.png` (miniatura y vista previa de Mixo verificadas de nuevo tras 2.3), `is-loaded`, sin `is-error`.
- [x] 3.3 Elegir Nutella con Navidad. Evidencia: aparece la burbuja "+1" (sobre el helado en Helado, al costado de la lata en Mixo), la foto no cambia y la etiqueta de carrito de la base es `Navidad (Sabor especial)`.

## 4. Documentación

- [x] 4.1 Registrar en la memoria `hope-barquillo` las entradas, imágenes y la regla de que en Helado/Mixo el sirope no cambia la foto. Evidencia: línea "ACTIVAS desde 2026-12-03" en el archivo de memoria.

## Workflow follow-up

- Archivar el change.
