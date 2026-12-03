# Design

## Context

- Motivación y alcance: ver proposal.md. Comportamiento: `sabor-del-mes` y `bases-helado` (sin cambios).
- Helado Hope y Mixo Hope usan el template `product.helado-v2.json` (sección `custom-product-v2`;
  Mixo activa `data-bubbles-side`). La vista previa es una sola foto: la `imagen_vaso` de la base
  elegida (`data-cup-url`) o, para las bases permanentes, el vaso clásico. Cada topping o sirope es una
  burbuja "+1" encima del vaso (Helado) o al costado de la lata (Mixo). A diferencia de la Barquilla,
  `imagenes_barquilla` no se usa.
- Las fotos de referencia de Dulce de leche: Helado `helado-hope-dulce-de-leche.webp` (1228×1281,
  vaso rosado Hope) y Mixo `mixo-dulce-de-leche.webp` (1024×1536, lata transparente con capas de crema
  y toppings que van con el sabor).

## Goals / Non-Goals

**Goals:**
- Navidad disponible como base en Helado Hope y Mixo Hope, con una foto que siga el estilo de las
  demás bases de cada armador.

**Non-Goals:**
- Fotos por sirope, banner o fechas para Navidad.
- Cambios en el tema o en la entrada `navidad-barquilla`.

## Decisions

1. **Una entrada por producto (`navidad`, `navidad-mixo`).** Sigue la convención de Alegría y Dulce
   de leche. Permite apagar Navidad en un armador sin tocar los otros. El handle `navidad` quedó libre
   cuando la entrada original pasó a `navidad-barquilla`.

2. **Imágenes generadas con Higgsfield (Seedream 5.5) editando la foto de Dulce de leche de cada
   armador.** Se pasó como segunda referencia `barquilla-navidad.png` para el color y la textura del
   helado Torta Negra.
   - Helado: solo cambia el color del helado; el vaso, el logo y el encuadre se conservan.
   - Mixo: la lata lleva solo capas de crema en distintos tonos de marrón (claro, chocolate con leche,
     cacao oscuro), sin elementos sólidos: sin trozos de torta, granola ni salsa. Se conservan la lata,
     la tapa y el logo. Una primera versión con trozos de torta negra, salsa y granola
     (`mixo-navidad.png`) se descartó a pedido de Hope; la definitiva (`mixo-navidad-crema.png`) se
     generó editando esa primera versión para mantener el mismo encuadre.
   - Los resultados se redimensionaron a las proporciones exactas de las fotos de referencia
     (1228×1281 y 1024×1536). El contorno opaco coincide con el de referencia, así que las burbujas no
     necesitan recalibrarse.
   *Alternativa descartada:* recolorear localmente. Sirve para el helado del vaso, pero no para quitar
   los toppings de la lata Mixo y rehacer sus capas.

3. **Carpeta `public/bases` de Files.** Ahí viven las fotos de base de los otros sabores. No se usó
   `public/torta-negra/` porque el script de la Barquilla espera exactamente una foto `base` en esa
   carpeta.

4. **`miniatura` = `imagen_vaso`.** Igual que en Alegría y Dulce de leche de Helado y Mixo.

5. **Crear en Borrador y publicar con confirmación.** Las entradas se crearon con `metaobjectCreate` en
   `DRAFT`, y se pasaron a `ACTIVE` con `metaobjectUpdate` después de que el usuario lo confirmara.

## Risks / Trade-offs

- [Las imágenes son generadas, no fotos de producto] → El equipo de diseño puede reemplazarlas en
  Files con otra versión. Basta con cambiar `imagen_vaso` y `miniatura` en cada entrada.
- [La lata Mixo de Navidad no muestra toppings, a diferencia de Alegría y Dulce de leche] → Es
  intencional (pedido de Hope). Cambiarla es solo regenerar la imagen y actualizar la entrada.
- [Un sabor nuevo de la Barquilla no se replica solo en Helado y Mixo] → Hace falta una entrada por
  producto con su propia imagen del vaso.

## Migration Plan

Ya aplicado. Rollback: pasar `navidad` y/o `navidad-mixo` a `DRAFT` en el admin (efecto inmediato), o
eliminarlas. Las imágenes de Files no afectan nada si ninguna entrada las referencia.
