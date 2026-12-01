# Design

## Context

La motivación está en `proposal.md`. Este es el estado actual del código y de la tienda:

- `sections/custom-product-v2.liquid` (Helado Hope y Mixo Hope, plantilla `helado-v2`) y
  `sections/custom-product-barquillo.liquid` repiten el mismo bloque Liquid. Ese bloque recorre
  `metaobjects.sabor_del_mes.values` y elige **una** entrada vigente con un ranking: producto propio
  > compartida, y a igual nivel la de inicio más reciente. Con esa entrada renderizan `#base-step`
  con dos botones fijos (`data-id="clasico"` / `data-id="mes"`).
- El JS (`assets/hope-customizer-v2.js`, `assets/barquillo-customizer.js`) modela la base como un
  binario `state.base = "clasico" | "mes"`. Los datos del sabor llegan en data-attrs del root
  (`data-flavor-name`, `data-flavor-cup-url`, `data-flavor-cup-asset`, `data-flavor-image`) y, en la
  Barquilla, en un JSON `[data-barq-flavor-previews]`. Ese diseño admite un solo sabor.
- `snippets/hope-flavor-banner.liquid` renderiza el banner de una entrada; su alt usa `fecha_fin`.
- Metaobjeto `sabor_del_mes` (MetaobjectDefinition/38777291004). Tiene la capacidad de publicación
  (estado Activo/Borrador) y los campos `nombre`, `descripcion`, `subtitulo_opcion`, `imagen_banner`,
  `imagen_vaso`, `cloudinary_vaso`, `miniatura`, `fecha_inicio`, `fecha_fin`, `producto` e
  `imagenes_barquilla` (JSON). Las fechas hoy son obligatorias de hecho, porque la vigencia las
  compara siempre.
- En el mobile wizard v2, `STEP_KEYS` agrega el paso `base` solo si existe `#base-step`.

## Goals / Non-Goals

**Goals:**
- Una sola fuente de verdad para resolver y renderizar las opciones de base, compartida por las dos
  secciones, para que Helado/Mixo y Barquilla no vuelvan a divergir.
- JS que maneje N opciones a partir de los datos de cada tarjeta, sin conocer los ids de antemano.
- Cambios de datos en la tienda aditivos y retrocompatibles con las entradas existentes.

**Non-Goals:**
- No se renombra el tipo `sabor_del_mes` ni se migran entradas a otro tipo.
- No se crea una app ni un panel de administración propio: el panel es el admin nativo de Shopify
  (editor del tema para las permanentes y Contenido › Metaobjetos para el resto).
- No se cambia el precio, la variante ni el add-on de premium según la base.

## Decisions

### D1. Bases permanentes en settings de sección, no en el metaobjeto

Las dos permanentes se configuran como settings de cada sección: se mantienen `base_clasica_nombre`,
`base_clasica_subtitulo` y `base_clasica_miniatura` (esta última hoy solo en Barquilla), y se agregan
`base_sin_azucar_nombre`, `base_sin_azucar_subtitulo`, `base_sin_azucar_miniatura` y
`base_sin_azucar_cloudinary_vaso` (opcional). El render las emite siempre, sin condición.

- *Por qué:* la regla de negocio es que las permanentes no se puedan apagar. Si fueran entradas del
  metaobjeto, el comerciante podría pasarlas a Borrador y el tema no tendría cómo impedirlo. En
  settings no existe un interruptor, y aun así los nombres y las imágenes no quedan escritos en el
  código (los defaults del schema son solo valores iniciales).
- *Alternativa descartada:* entradas con `tipo = "Permanente"` que ignoren estado y fechas. Falla
  justamente con el Borrador, porque una entrada en Borrador no se puede leer desde Liquid.

### D2. Activación con el estado nativo Activo/Borrador

"Activar/desactivar" usa el estado de publicación de la entrada. Desde el storefront, Liquid solo ve
las entradas Activas, así que el tema no necesita filtrar por estado y desactivar nunca borra.

- *Por qué:* ya existe en el admin, se entiende solo y evita tener dos interruptores que se
  contradigan (estado y un booleano `activo`).
- *Verificación previa obligatoria (tarea 1.1):* confirmar en el storefront que una entrada en
  Borrador no aparece en `metaobjects.sabor_del_mes.values`. Si apareciera, el plan B es agregar un
  campo booleano `activo` (default true) y filtrarlo en el snippet. La spec no cambia.

### D3. Generalizar `sabor_del_mes` en lugar de crear un tipo nuevo

Se actualiza la definición así: nombre visible "Bases y sabores"; campo nuevo `tipo`
(`single_line_text_field` con choices "Base" / "Sabor especial"; vacío equivale a "Sabor
especial"); campo nuevo `orden` (`number_integer`, opcional); `fecha_inicio` y `fecha_fin` pasan a
opcionales.

- *Por qué:* todas las referencias Liquid, el JSON de `imagenes_barquilla`, el setting
  `sabor_del_mes_forzado` (de tipo `metaobject` con `metaobject_type: sabor_del_mes`) y las entradas
  ya cargadas siguen funcionando. Cambiar el handle del tipo rompería el setting de las secciones y
  obligaría a recrear las entradas.
- *Costo asumido:* el handle técnico `sabor_del_mes` queda con un nombre histórico. El comerciante ve
  "Bases y sabores".

### D4. Snippet compartido `hope-base-options`

Un snippet nuevo resuelve y renderiza todo el bloque de base: los banners y el fieldset
`[data-group="base"]` con sus tarjetas. Los dos callers lo usan en lugar del bloque duplicado.
Parámetros explícitos (el scope de `render` está aislado): `product`, `settings: section.settings`,
`legend` (con numeración en v2, sin ella en Barquilla), `classic_thumb_url` y
`classic_preview_url`. Cada sección los calcula como hoy, con Cloudinary en v2 y foto base del cono
en Barquilla.

Resolución dentro del snippet:
1. Se recorre `metaobjects.sabor_del_mes.values` y se descartan las entradas de otro producto. Se
   evalúan las fechas solo si existen, comparando como `%Y-%m-%d` contra `'now'`, igual que hoy.
2. La entrada forzada (`settings.sabor_del_mes_forzado`) se incluye ignorando sus fechas y sin
   duplicarse.
3. Orden: Liquid no ordena drops por un campo anidado, así que se arma una clave de texto
   `<orden con 4 dígitos, vacío = 9999>|<nombre en minúsculas>|<índice>`, se ordena con `sort` y se
   recorre el resultado.
4. Si `settings.mostrar_sabor_del_mes` es false, se omiten las entradas y los banners, pero las
   permanentes **siempre** se renderizan. El setting conserva su ID; se ajustan su label y su info.

Cada tarjeta es un `<button type="button" aria-pressed>` (la tarjeta entera es el área clickeable)
con datos autodescriptivos:
- `data-id`: `clasico`, `sin-azucar` o `mo-<handle de la entrada>`.
- `data-kind`: `permanent`, `base` o `special`.
- `data-cart-label`: el nombre, o "<nombre> (Sabor especial)" si es sabor.
- `data-cup-asset` / `data-cup-url`: la vista previa de v2. Vacío significa imagen base.
- `data-banner`: el índice del banner asociado, si la entrada tiene banner.
- En la Barquilla, un `<script type="application/json" data-base-previews>` con el mapa
  `{ id: { base, siropes } }` construido desde `imagenes_barquilla` de cada entrada. Reemplaza al
  `[data-barq-flavor-previews]` único.

Banners: se renderiza uno por entrada que lo tenga (vía `hope-flavor-banner`, con `hidden` salvo el
inicial). Solo el inicial se carga en `eager`/`fetchpriority: high` y el resto en `lazy`. Para eso
se agrega un parámetro opcional `loading` al snippet del banner, y su alt omite la fecha si no hay
`fecha_fin` (ya lo hace hoy cuando `end_month` es blank).

- *Alternativa descartada:* mantener la lógica duplicada en cada sección. Fue así como Barquilla y
  v2 tuvieron que portarse a mano en noviembre.

### D5. JS: la base como id y los datos leídos de la tarjeta

`state.base` pasa a guardar el `data-id` seleccionado (default `"clasico"`). Un helper
`selectedBaseEl()` devuelve la tarjeta activa, y de ella se leen el preview, el kind (para la
insignia, que se muestra solo con `special` y reemplaza a `is-flavor-month`), el banner que hay que
mostrar (el de la tarjeta o, si no tiene, el inicial) y la property `Base` (`data-cart-label`). Se
eliminan `FLAVOR_NAME`, `FLAVOR_CUP_*`, `FLAVOR_IMAGE` y `FLAVOR_PREVIEWS` del root. En v2,
`STEP_KEYS` incluye siempre `base`. El reinicio vuelve a `"clasico"`. La reinicialización por
`shopify:section:load` sigue siendo idempotente, porque los datos se releen del DOM.

### D6. Estilos

Se reutilizan `.hopecfg__choice` / `.hope2__base-choice` y se pasa `.hope2__base-grid` de 2
columnas fijas a una grilla intrínseca: `repeat(auto-fill, minmax(min(100%, 7.25rem), 1fr))`, con
`min-width: 0` y nombres centrados con `overflow-wrap: anywhere`. La tarjeta es compacta y la
miniatura es un círculo fijo de 68 px con `object-fit: contain` (la imagen se ve completa), fondo
blanco y un anillo suave para que se distinga sobre la tarjeta activa. El estado seleccionado reutiliza el `is-active` existente
(borde y check). Los estilos de Barquilla siguen scopeados en `.hopecfg--barquillo`.

## Risks / Trade-offs

- [`metaobjects.<tipo>.values` devuelve un máximo por página (50)] → Con decenas de entradas
  históricas podrían quedar fuera algunas activas. Mitigación: documentar en el `info` del setting
  que conviene archivar o borrar las entradas viejas en vez de acumularlas. Hoy hay menos de 5.
- [La etiqueta del carrito cambia de "(Sabor del mes)" a "(Sabor especial)"] → El personal que lee
  los pedidos verá un texto nuevo. Mitigación: avisar al negocio al desplegar.
- [Paso de base siempre visible: el flujo de Helado/Mixo pasa a 4 pasos para todos] → Suma un toque
  antes del tamaño. Lo exige el requerimiento (las permanentes siempre se muestran); el paso trae
  "Griego clásico" preseleccionado, así que se puede avanzar sin elegir.
- [Banners múltiples en la página] → Más bytes. Mitigación: solo el visible inicial es eager; el
  resto es lazy y queda oculto.
- [Entradas existentes con fechas] → Siguen respetando sus fechas. La de `alegria-barquilla` vence
  el 2026-11-30 y quedará oculta hasta que se le quite la fecha de fin o se reprograme. Es el
  comportamiento esperado y se revisa en la migración de datos.

## Migration Plan

1. **Datos (aditivos, antes del tema):** con `shopify store execute --allow-mutations`, ejecutar
   `metaobjectDefinitionUpdate` (nombre visible, `tipo`, `orden`, fechas opcionales). El tema actual
   ignora los campos nuevos, así que no rompe nada.
2. Verificar el comportamiento del Borrador en Liquid (D2).
3. Crear o actualizar entradas: "Dulce de leche", "Alegría" y "Navidad" con `tipo = "Sabor
   especial"`, sin fechas y en **Borrador** si todavía no tienen imágenes, para que el comerciante
   las cargue y las active. Las entradas existentes se revisan una por una.
4. **Tema:** commit a `develop` (tema de desarrollo), verificar con Playwright y después, con
   confirmación del usuario, pasar a `main` (live).
5. **Rollback:** revertir el commit del tema. Los cambios de la definición son aditivos y pueden
   quedar; con el tema anterior, las fechas opcionales solo implican que una entrada sin fechas no
   se considere vigente.

## Open Questions

- Imágenes definitivas (miniatura, vaso, banner y fotos del cono de Barquilla) de "Dulce de leche",
  "Navidad" y "Griego sin azúcar": las aporta el negocio y se cargan desde el admin o el editor del
  tema sin cambiar código.
