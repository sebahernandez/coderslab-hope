# Tasks

## 1. Datos de la tienda (metaobjeto)

- [x] 1.1 Verificar en el storefront de desarrollo que una entrada `sabor_del_mes` en Borrador no aparece en `metaobjects.sabor_del_mes.values`: pasar temporalmente una entrada a Borrador, renderizar el armador y confirmar que no se lista. Si aparece, aplicar el plan B de design D2 (campo booleano `activo`) y anotarlo en design.md.
- [x] 1.2 Ejecutar `metaobjectDefinitionUpdate` sobre MetaobjectDefinition/38777291004 con `shopify store execute --allow-mutations`: nombre visible "Bases y sabores", campo `tipo` (choices "Base" / "Sabor especial"), campo `orden` (`number_integer`) y `fecha_inicio`/`fecha_fin` no obligatorias. Verificar con una query de la definición que los campos y las validaciones quedaron así.
- [x] 1.3 Revisar las entradas existentes (incluida `alegria-barquilla`), asignarles `tipo` y `orden`, y crear "Dulce de leche", "Alegría" y "Navidad" como "Sabor especial" sin fechas (en Borrador las que todavía no tengan imágenes). Verificar con una query de `metaobjects(type: "sabor_del_mes")` el nombre, el tipo, el orden, las fechas y el estado de cada una.

## 2. Snippet compartido de bases

- [x] 2.1 Agregar a `snippets/hope-flavor-banner.liquid` el parámetro opcional `loading` (default `eager`) y documentarlo en su `{% doc %}`. Verificar que sin el parámetro el HTML de los callers actuales queda igual y que el alt omite la fecha cuando falta `fecha_fin`.
- [x] 2.2 Crear `snippets/hope-base-options.liquid` con su `{% doc %}`, siguiendo design D4: resolución de las entradas disponibles (producto, fechas opcionales, entrada forzada sin duplicar, gate `mostrar_sabor_del_mes`), orden por clave `orden|nombre|índice`, banners (solo el inicial visible y eager) y fieldset `[data-group="base"]` con las dos permanentes siempre primero y una tarjeta `<button aria-pressed>` por opción con `data-id`, `data-kind`, `data-cart-label`, `data-cup-asset`/`data-cup-url` y `data-banner`. Si se pasa `barquillo: true`, emitir además el JSON `[data-base-previews]`. Verificar con `shopify theme check` sin errores nuevos en el snippet.

## 3. Helado Hope y Mixo Hope (`custom-product-v2`)

- [x] 3.1 En `sections/custom-product-v2.liquid`, reemplazar el bloque de resolución de `flavor` y el `#base-step` por `render 'hope-base-options'`, con el legend "1 · Elige la base del helado" y `step_offset` fijo en 1. Quitar los data-attrs `data-flavor-*` del root. Agregar los settings `base_sin_azucar_nombre`, `base_sin_azucar_subtitulo`, `base_sin_azucar_miniatura`, `base_sin_azucar_cloudinary_vaso` y `base_clasica_miniatura`, y ajustar el label y la info de `mostrar_sabor_del_mes` sin cambiar IDs. Verificar con theme check y con el editor del tema que los settings aparecen y que los existentes conservan sus valores.
- [x] 3.2 En `assets/hope-customizer-v2.js`, aplicar design D5: `state.base` como id, preview, insignia y banner leídos de la tarjeta activa, `STEP_KEYS` siempre con `base`, reinicio a `"clasico"` y property `Base` desde `data-cart-label`. Verificar con Playwright en `shopify theme dev` que en /products/helado-hope y /products/mixo-hope el flujo es de 4 pasos ("Paso 1 de 4", "Continuar paso 2"), que se puede elegir cualquier base, que la vista previa cambia, que "Reiniciar" vuelve a "Griego clásico" y que no hay errores en consola.
- [x] 3.3 En `assets/hope-customizer-v2.css`, aplicar design D6 (grilla intrínseca, miniatura cuadrada uniforme con `object-fit: cover`, nombres que se ajustan, estado seleccionado). Verificar con capturas a 375 px y 1280 px, con 2 y con 5 opciones, que no hay scroll horizontal, que las miniaturas tienen el mismo tamaño y que la seleccionada se distingue.
- [x] 3.4 Verificar en el carrito (Playwright) que Helado Hope con "Griego sin azúcar" lleva `Base: Griego sin azúcar` con el mismo precio y la misma variante que con "Griego clásico", y que Mixo Hope con un sabor especial lleva `Base: <nombre> (Sabor especial)`. Si hay premium, confirmar que la línea add-on se mantiene.

## 4. Barquilla (`custom-product-barquillo`)

- [x] 4.1 En `sections/custom-product-barquillo.liquid`, reemplazar la resolución de `flavor`, el `#base-step` y el JSON `[data-barq-flavor-previews]` por `render 'hope-base-options'` con `barquillo: true` y el legend sin numeración. Agregar los settings de "Griego sin azúcar" y quitar los data-attrs `data-flavor-*`. Verificar con theme check y en el editor del tema.
- [x] 4.2 En `assets/barquillo-customizer.js`, generalizar la base a un id: la vista previa por sirope se lee de `[data-base-previews][id]`, las bases permanentes usan las fotos del cono clásico, la insignia solo aparece con `special` y la property `Base` sale de `data-cart-label`. Se mantiene el mensaje de imagen no disponible. Verificar con Playwright en /products/barquillo los escenarios de "Vista previa de la Barquilla" (sabor con y sin sirope, sirope sin foto, cambio entre dos sabores, "Griego sin azúcar" con Nutella, foto que falla) y el carrito (`Base: Alegría (Sabor especial)`, `Sirope: Nutella ★`).
- [x] 4.3 Ajustar los estilos `.hopecfg--barquillo .hope2__base-step` si la grilla nueva lo requiere. Verificar con capturas a 375 px y 1280 px que no hay scroll horizontal.

## 5. Verificación integrada

- [x] 5.1 Disponibilidad end to end en desarrollo: pasar una entrada a Borrador (desaparece de los tres armadores) y volverla a Activo (reaparece); poner una entrada con fin vencido (no se muestra); dejar una entrada sin fecha de fin (se muestra); asociar una entrada solo a la Barquilla (no aparece en Helado ni en Mixo). Verificar cada caso con Playwright.
- [x] 5.2 Accesibilidad del selector: navegar con Tab y activar con Enter/Espacio en los tres armadores, y confirmar `aria-pressed` y el nombre del grupo en el árbol de accesibilidad de Playwright. Re-render del editor (`shopify:section:load`): confirmar que no se duplican los listeners y que la selección funciona después de recargar la sección.
- [x] 5.3 Correr `shopify theme check` sobre el tema completo y confirmar que no hay hallazgos nuevos respecto de `develop`.

## Workflow follow-up

- Commit y push a `develop`, verificación en el tema de desarrollo y, con confirmación del usuario, pase a `main` (live).
- Avisar al negocio que la property del pedido ahora dice "(Sabor especial)" y cómo activar o desactivar entradas en Contenido › Metaobjetos › Bases y sabores.
- Archivar el change con `/opsx:archive` una vez verificado en vivo.
