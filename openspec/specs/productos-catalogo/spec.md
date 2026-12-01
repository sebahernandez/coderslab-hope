# Catálogo de Productos (Mixo, Milkshake, Barquillo y Vitrina de Colección)

## Purpose

Documentar los productos del catálogo Hope más allá del Helado Hope base: Mixo Hope (clon del armador
con aviso de delivery), Milkshake (combos pre-armados por tamaño con armador dedicado), Barquillo
(solo 1 sirope, con armador dedicado) y la vitrina de colección (grid minimalista con filtro por chips).

## Requirements

### Requirement: Mixo Hope reutiliza el armador con aviso de delivery

El sistema SHALL servir Mixo Hope (gid 9454592786684) con el mismo template `helado-v2` y su propia
base de precios ($5/$7/$9), mostrando título dinámico ("Crea tu Mixo Hope") e imagen base propia
(`hope-mixo-fixed-default-v1`).

#### Scenario: Página de Mixo Hope

- **WHEN** el cliente visita `/products/mixo-hope`
- **THEN** ve el armador con el título "Crea tu Mixo Hope" y su imagen base propia, reutilizando la
  sección `custom-product-v2`

### Requirement: Milkshake como combos por tamaño

El sistema SHALL servir Milkshake (gid 9461419311356) con dos opciones nativas: "Combo" (option1:
Fresa / Vainilla / Chocolate) y "Tamaño" (option2: Pequeño / Mediano / Grande), es decir 9 variantes.
El armador SHALL mostrar primero el paso "1 · Elige tu tamaño" y después "2 · Elige tu combo", con una
card por combo tomada del metafield `custom.milkshake_combos`.

#### Scenario: Tamaño Pequeño preseleccionado al abrir

- **WHEN** el cliente abre `/products/milkshake`
- **THEN** la tarjeta "Pequeño" aparece seleccionada, el total y las cards de combo muestran el
  precio de la variante Pequeño de cada combo sin el prefijo "Desde", y "Añadir al carrito" está
  habilitado

#### Scenario: Reiniciar la vista

- **WHEN** el cliente eligió otro tamaño y pulsa reiniciar
- **THEN** el armador vuelve al primer combo con el tamaño "Pequeño" seleccionado

#### Scenario: Elegir tamaño y combo

- **WHEN** el cliente elige "Grande" y el combo "Vainilla"
- **THEN** el total muestra el precio de la variante "Vainilla / Grande" ($8.00) y "Añadir" mete esa
  variante. El carrito la muestra como "Vainilla, Grande" sin las properties redundantes
  `Combo`/`Tamaño`.

### Requirement: Selector de tamaño con tarjeta de precio

Todo selector de tamaño de un armador Hope (Helado Hope, Mixo Hope, Milkshake y cualquier producto
nuevo con tamaños) SHALL usar el mismo formato y diseño de tarjeta. La referencia canónica es el paso
de tamaño de `sections/custom-product-v2.liquid` con sus estilos en `assets/hope-customizer-v2.css`.
Un armador dedicado puede replicar esos estilos en su propio CSS, acotados a su raíz (como
`.hopecfg--milkshake` en `assets/milkshake-customizer.css`), pero no SHALL inventar otro diseño de
tamaño.

#### Scenario: Nuevo armador con tamaños

- **WHEN** se agrega un selector de tamaño a cualquier armador
- **THEN** se ve igual que el paso de tamaño de Helado Hope: precio grande partido arriba, nombre
  debajo con divisoria, y el tamaño elegido resaltado en rosa

#### Scenario: El precio del tamaño depende de otra opción

- **WHEN** el precio del tamaño depende de otra elección (por ejemplo, el combo del Milkshake)
- **THEN** la tarjeta actualiza su precio partido al cambiar esa elección, sin perder el formato

### Requirement: Armador de Milkshake aislado del JS global v1

El sistema SHALL usar el atributo raíz `data-hopecfg-ms` en la sección de Milkshake para que el JS
global `toppings-customizer.js` (que inicializa sobre `[data-hopecfg]`) no la capture, y matchear la
variante por nombre de opción (no por posición).

#### Scenario: El armador de Milkshake no es capturado por el JS global

- **WHEN** la página de Milkshake se carga con el asset global presente
- **THEN** solo el `milkshake-customizer.js` dedicado inicializa la sección `[data-hopecfg-ms]`

### Requirement: Vitrina de colección con filtro por chips

El sistema SHALL renderizar las páginas de colección con la sección `collection-showcase` (grid propio
+ chips), filtrando client-side por el `match_tag` de cada chip contra los tags del producto y
ocultando productos con tag `addon`.

#### Scenario: Filtrar por categoría

- **WHEN** el cliente pulsa el chip "Milkshakes"
- **THEN** el grid muestra solo los productos con el tag correspondiente, sin recargar la página

### Requirement: Barquillo como producto sin tamaños ni toppings

El sistema SHALL ofrecer el producto Barquillo (handle `barquillo`) publicado en Tienda online y POS,
con la imagen del cono de vainilla de Cloudinary, sin opción de tamaño, sin grupo de toppings y con
inventario no rastreado.

#### Scenario: Página del Barquillo

- **WHEN** el cliente visita `/products/barquillo`
- **THEN** ve el armador "Crea tu Barquillo" con la imagen del cono, solo el grupo de siropes y
  ningún selector de tamaño ni de toppings

### Requirement: Selección única de 1 sirope en el Barquillo

El armador del Barquillo SHALL permitir como máximo 1 sirope (estándar o premium); elegir otro sirope
reemplaza al anterior. Añadir al carrito MUST exigir exactamente 1 sirope.

#### Scenario: Reemplazo de sirope

- **WHEN** el cliente tiene "Chocolate" elegido y pulsa "Frutos rojos"
- **THEN** queda solo "Frutos rojos" seleccionado

#### Scenario: Sin sirope

- **WHEN** el cliente no tiene ningún sirope seleccionado
- **THEN** no puede añadir al carrito y ve el mensaje de que falta elegir 1 sirope

### Requirement: Precio del Barquillo según sirope

El precio del Barquillo SHALL ser $1.50 con un sirope estándar y $2.50 con un sirope premium (★).

#### Scenario: Sirope estándar

- **WHEN** el cliente elige un sirope estándar
- **THEN** el total mostrado es $1.50

#### Scenario: Sirope premium

- **WHEN** el cliente elige un sirope premium
- **THEN** el total mostrado es $2.50

### Requirement: Barquillo en una sola línea del carrito

Añadir un Barquillo SHALL crear una única línea nativa cuyo precio coincide con el total mostrado,
con la property legible del sirope, sin línea add-on de extras y sin mostrar la opción interna de
premium en el carrito.

#### Scenario: Añadir Barquillo con sirope premium

- **WHEN** el cliente añade un Barquillo con un sirope premium
- **THEN** el carrito tiene 1 línea "Barquillo" a $2.50 con la property del sirope, y no aparece la
  línea "Extras personalizados" ni la opción interna de premium

### Requirement: Precios del Milkshake desde sus variantes

Los precios del Milkshake SHALL venir de las variantes de Shopify y nunca fijarse en el código, y NO
SHALL mostrar el prefijo "Desde". Los precios vigentes son Fresa $5 / $6 / $7.50, Chocolate $5 / $7 /
$8 y Vainilla $5 / $7 / $8.

#### Scenario: Precio de una variante intermedia

- **WHEN** el cliente elige "Mediano" y el combo "Fresa"
- **THEN** el total muestra $6.00, sin el prefijo "Desde"

#### Scenario: Cambio de precio en el admin

- **WHEN** el comerciante cambia el precio de una variante del Milkshake en el admin
- **THEN** el armador muestra el precio nuevo sin cambios en el código del tema

### Requirement: Tamaño del Milkshake obligatorio y preseleccionado

El tamaño del Milkshake SHALL ser obligatorio y SHALL venir preseleccionado en "Pequeño" (el primer
valor de la opción "Tamaño"), tanto en el render del servidor (`is-active` y `aria-pressed="true"`)
como en el estado inicial del JS. Reiniciar la vista SHALL volver a "Pequeño".

#### Scenario: Pequeño marcado desde el servidor

- **WHEN** se carga `/products/milkshake` y todavía no corrió el JS del armador
- **THEN** la tarjeta "Pequeño" ya tiene la clase `is-active` y `aria-pressed="true"`

### Requirement: Milkshake sin opción Tamaño

Si el producto Milkshake no tiene la opción "Tamaño", el armador SHALL comportarse como antes de los
tamaños: solo combo, numerado "1 · Elige tu combo".

#### Scenario: Producto sin tamaños

- **WHEN** el Milkshake no tiene la opción "Tamaño"
- **THEN** el armador muestra solo el paso "1 · Elige tu combo", sin paso de tamaño

### Requirement: Paso y grilla del selector de tamaño

El selector de tamaño SHALL ser un paso numerado "N · Elige tu tamaño" (`hopecfg__legend`) con una
grilla de 3 columnas (`hopecfg__grid hopecfg__grid--3`) y un botón
`hopecfg__choice hopecfg__choice--size` por tamaño.

#### Scenario: Paso de tamaño con tres opciones

- **WHEN** se abre el paso de tamaño de un armador con tres tamaños
- **THEN** se ve el título numerado "N · Elige tu tamaño" y las tres tarjetas en una grilla de 3
  columnas

### Requirement: Contenido de la tarjeta de tamaño

Cada tarjeta de tamaño SHALL mostrar arriba el precio grande dentro de `[data-size-price]`, partido en
`hope2__size-price-currency` / `-integer` / `-fraction`, con el `$` y los centavos chicos y elevados y
el entero grande, y abajo el nombre del tamaño (`hopecfg__choice-name`) separado por una línea
divisoria superior.

#### Scenario: Partes de la tarjeta

- **WHEN** se abre el paso de tamaño de cualquier armador
- **THEN** cada tarjeta muestra arriba el precio partido (signo y centavos chicos y elevados, entero
  grande) y debajo el nombre del tamaño tras una divisoria

### Requirement: Estilos y estados de la tarjeta de tamaño

La tarjeta de tamaño SHALL ser neutra (fondo blanco, borde fino `#e8dfe3`). El tamaño elegido SHALL
usar fondo `#fff3f8`, borde `#b87996`, texto `#873552` y una pastilla `#f3dfe8` detrás del precio. La
tarjeta SHALL no mostrar check y SHALL tener un alto mínimo de toque de 44px.

#### Scenario: Tamaño elegido

- **WHEN** el cliente elige "Mediano"
- **THEN** esa tarjeta pasa a fondo `#fff3f8`, borde `#b87996`, texto `#873552` y pastilla `#f3dfe8`
  detrás del precio, las demás quedan blancas con borde `#e8dfe3`, y ninguna muestra check

### Requirement: Precio de la tarjeta de tamaño desde la variante

El precio de cada tarjeta de tamaño SHALL venir de la variante de Shopify: se renderiza en el servidor
y el JS lo actualiza con el mismo marcado.

#### Scenario: Precio visible antes del JS

- **WHEN** se carga un armador con selector de tamaño y todavía no corrió su JS
- **THEN** cada tarjeta ya muestra el precio partido de su variante, con el mismo marcado que usa el JS
