# Proposal

## Why

Hoy el armador ofrece una sola base fija ("Yogurt Griego Clásico") y, como mucho, un único sabor
del mes elegido por fechas obligatorias. El negocio necesita sumar "Griego sin azúcar" como base
permanente, incorporar bases opcionales y ofrecer varios sabores especiales (Dulce de leche, Alegría,
Navidad) a la vez. Además, el comerciante debe poder activarlos y desactivarlos desde el admin cuando
quiera, sin fechas obligatorias, sin borrar entradas y sin tocar el código del tema.

## What Changes

- Dos **bases permanentes** ("Griego clásico" y "Griego sin azúcar") configurables en los settings
  de cada armador (nombre, subtítulo y miniatura). Se muestran siempre y el comerciante no puede
  ocultarlas.
- El metaobjeto `sabor_del_mes` se generaliza a un catálogo de **bases opcionales y sabores
  especiales** (nombre visible en el admin: "Bases y sabores"). Se le agregan los campos `tipo` y
  `orden`, y las fechas pasan a ser **opcionales**: sin fecha de fin, la entrada queda vigente sin
  límite. Para activar o desactivar se usa el estado nativo de la entrada (Activo/Borrador), así que
  desactivar nunca elimina la entrada.
- **Disponibilidad:** se muestran **todas** las entradas activas y vigentes del producto (o
  compartidas), no solo una. El cambio de mes no desactiva nada por sí solo.
- **Selector visual de base** con N tarjetas de selección única: primero las permanentes y después
  las opcionales y especiales según su orden. Cada tarjeta lleva miniatura uniforme, nombre,
  indicador de selección y estado visual diferenciado, y se selecciona pulsando cualquier parte de
  ella.
- **BREAKING (flujo):** el paso "Elige la base del helado" se muestra **siempre** en Helado Hope y
  Mixo Hope (flujo de 4 pasos), y la selección de base se muestra siempre en la Barquilla. Hoy solo
  aparecen cuando hay un sabor del mes vigente.
- El banner promocional se muestra para la opción seleccionada si tiene banner y, si no lo tiene,
  para el primer sabor especial vigente que sí lo tenga.
- La línea del carrito sigue llevando la property `Base` con el nombre de la base elegida, sin
  cambio de precio ni de variante.
- Se cargan en la tienda las entradas iniciales: Dulce de leche, Alegría y Navidad (tipo "Sabor
  especial") y se migran las entradas existentes.

## Capabilities

### New Capabilities
- `bases-helado`: bases permanentes, selector visual de base de N opciones, comportamiento de
  selección y registro de la base elegida en el carrito, en Helado Hope, Mixo Hope y Barquilla.

### Modified Capabilities
- `sabor-del-mes`: el metaobjeto pasa a ser un catálogo de bases opcionales y sabores especiales,
  con activación por estado, fechas opcionales y varias entradas simultáneas. Cambian las reglas de
  vigencia, el banner y la integración con la Barquilla. Los requisitos de selección de dos opciones
  y de property `Base` se trasladan a `bases-helado`.
- `configurador-helado`: el flujo de Helado Hope y Mixo Hope pasa a ser siempre de cuatro pasos
  (base, tamaño, toppings, sirope) y las etiquetas del wizard móvil se ajustan a eso.

## Impact

- **Tema:** `sections/custom-product-v2.liquid`, `sections/custom-product-barquillo.liquid`,
  `assets/hope-customizer-v2.js`, `assets/barquillo-customizer.js`, `assets/hope-customizer-v2.css`,
  `snippets/hope-flavor-banner.liquid` y un snippet nuevo para resolver las opciones de base, compartido
  por ambas secciones. Se preservan los IDs de settings existentes (`mostrar_sabor_del_mes`,
  `sabor_del_mes_forzado`, `base_clasica_*`) y se agregan los de la base sin azúcar.
- **Tienda (datos):** actualización de la definición del metaobjeto `sabor_del_mes`
  (MetaobjectDefinition/38777291004): nombre visible, campos `tipo` y `orden`, y fechas no
  obligatorias. También se crean o actualizan entradas con `shopify store execute --allow-mutations`.
- **Carrito/pedidos:** sin cambios de precio, variantes ni add-on de premium. Solo cambian los
  valores posibles de la property `Base`.
- **Fuera de alcance:** Milkshake, la disponibilidad por sucursal (la tienda es una sola) y los
  precios distintos por base.
