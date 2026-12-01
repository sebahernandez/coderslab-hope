# Spec Delta

## Purpose

Define las bases del helado que el cliente puede elegir en los armadores de Helado Hope, Mixo Hope
y Barquilla: dos bases permanentes siempre disponibles y las bases opcionales y sabores especiales
activos, presentados en un selector visual de selección única.

## ADDED Requirements

### Requirement: Bases permanentes siempre disponibles

Los armadores de Helado Hope, Mixo Hope y Barquilla SHALL ofrecer siempre dos bases permanentes:
"Griego clásico" y "Griego sin azúcar". Su disponibilidad MUST NOT depender de fechas, temporadas ni
del estado de entradas del admin, y el comerciante MUST NOT poder ocultarlas desde la configuración.

#### Scenario: Bases permanentes sin entradas en el admin

- **WHEN** no existe ninguna entrada activa de bases o sabores y el cliente abre /products/helado-hope
- **THEN** el selector de base muestra "Griego clásico" y "Griego sin azúcar"

#### Scenario: Bases permanentes en la Barquilla y Mixo Hope

- **WHEN** el cliente abre /products/barquillo o /products/mixo-hope en cualquier fecha
- **THEN** el selector de base muestra "Griego clásico" y "Griego sin azúcar"

### Requirement: Presentación de las bases permanentes editable sin código

El comerciante SHALL poder cambiar, desde la configuración de la sección de cada armador, el nombre,
el subtítulo y la miniatura de cada base permanente sin modificar archivos del tema. Si falta la
miniatura, la opción SHALL usar la imagen de base del producto; si falta el nombre, SHALL usar el
nombre por defecto de esa base.

#### Scenario: El comerciante renombra una base permanente

- **WHEN** el comerciante cambia el nombre de la segunda base permanente a "Yogurt Griego Sin Azúcar"
  en el editor del tema
- **THEN** el selector muestra "Yogurt Griego Sin Azúcar" sin cambios en el código

#### Scenario: Base permanente sin miniatura

- **WHEN** la base "Griego sin azúcar" no tiene miniatura configurada
- **THEN** su tarjeta muestra la imagen de base del producto como miniatura, con el mismo tamaño que
  las demás

### Requirement: Opciones del selector y su orden

El selector de base SHALL mostrar primero las dos bases permanentes y después las bases opcionales y
sabores especiales disponibles para el producto (ver capacidad `sabor-del-mes`), ordenados por su
orden configurado y, a igual orden, por nombre. Las entradas no disponibles MUST NOT mostrarse.

#### Scenario: Varias opciones activas

- **WHEN** están disponibles "Dulce de leche" (orden 2) y "Alegría" (orden 1)
- **THEN** el selector muestra, en este orden, "Griego clásico", "Griego sin azúcar", "Alegría" y
  "Dulce de leche"

#### Scenario: Entrada desactivada

- **WHEN** el comerciante pasa la entrada "Navidad" a Borrador
- **THEN** "Navidad" no aparece en el selector y el resto de las opciones se muestra igual

### Requirement: Selección única de base

El cliente SHALL poder elegir exactamente una base por helado. "Griego clásico" SHALL estar
seleccionada al abrir el armador y al reiniciarlo, y pulsar la opción ya seleccionada MUST NOT
dejar el helado sin base.

#### Scenario: Cambiar de base

- **WHEN** el cliente tiene "Griego clásico" seleccionada y pulsa "Griego sin azúcar"
- **THEN** "Griego sin azúcar" queda seleccionada y "Griego clásico" deja de estarlo

#### Scenario: Pulsar la base ya seleccionada

- **WHEN** el cliente pulsa "Griego sin azúcar" estando ya seleccionada
- **THEN** sigue seleccionada

#### Scenario: Reiniciar el armador

- **WHEN** el cliente pulsa "Reiniciar" con "Alegría" seleccionada
- **THEN** la base vuelve a "Griego clásico"

### Requirement: Tarjetas visuales de base

Cada opción del selector SHALL ser una tarjeta con miniatura, nombre, subtítulo opcional e indicador
de selección. Todas las miniaturas SHALL tener la misma proporción y tamaño. La tarjeta seleccionada
SHALL distinguirse visualmente de las demás, y pulsar cualquier área de la tarjeta SHALL
seleccionarla.

#### Scenario: Pulsar fuera del nombre

- **WHEN** el cliente pulsa sobre la miniatura de "Dulce de leche"
- **THEN** "Dulce de leche" queda seleccionada

#### Scenario: Miniaturas de tamaños distintos

- **WHEN** las imágenes cargadas para "Alegría" y "Griego clásico" tienen proporciones distintas
- **THEN** ambas miniaturas se muestran con la misma proporción y tamaño, sin deformarse

### Requirement: Selector de base responsive

El selector SHALL adaptarse al ancho disponible sin scroll horizontal, tanto en móvil como en
escritorio, y los nombres largos SHALL ajustarse en varias líneas sin desbordar la tarjeta. Los
estilos SHALL usar los tokens y patrones visuales existentes del armador.

#### Scenario: Cinco opciones en pantalla angosta

- **WHEN** el cliente abre el armador a 375 px de ancho con cinco opciones de base
- **THEN** todas las tarjetas se ven completas, sin scroll horizontal de la página

#### Scenario: Nombre largo

- **WHEN** una base se llama "Yogurt Griego Clásico Edición Especial de Temporada"
- **THEN** el nombre se ajusta en varias líneas dentro de su tarjeta

### Requirement: Accesibilidad del selector de base

El selector SHALL tener un nombre accesible de grupo, cada opción SHALL ser operable con teclado y
SHALL exponer su estado seleccionado a lectores de pantalla. Las miniaturas SHALL ser decorativas
(texto alternativo vacío) porque el nombre ya identifica la opción.

#### Scenario: Selección con teclado

- **WHEN** el cliente llega con Tab a "Griego sin azúcar" y pulsa Enter o Espacio
- **THEN** la opción queda seleccionada y un lector de pantalla la anuncia como seleccionada

### Requirement: Vista previa según la base elegida

Al elegir una base, la vista previa del armador SHALL mostrar la imagen del vaso o cono configurada
para esa base. Si la base elegida no tiene imagen propia para la vista previa, SHALL mostrar la
imagen de base del producto.

#### Scenario: Base con imagen de vaso

- **WHEN** el cliente elige "Dulce de leche", que tiene imagen del vaso
- **THEN** la vista previa muestra el vaso de Dulce de leche

#### Scenario: Base sin imagen de vaso

- **WHEN** el cliente elige "Griego sin azúcar" y no tiene imagen de vista previa configurada
- **THEN** la vista previa muestra la imagen de base del producto

### Requirement: Base elegida en la línea del carrito sin cambio de precio

Al añadir al carrito, la línea del helado o de la Barquilla SHALL incluir la property visible `Base`
con el nombre de la base elegida; para un sabor especial, el nombre SHALL ir seguido de
" (Sabor especial)". El precio, la variante y la línea add-on de premium SHALL ser los mismos con
cualquier base.

#### Scenario: Pedido con base permanente

- **WHEN** el cliente elige "Griego sin azúcar", tamaño Pequeño y 2 toppings básicos en Helado Hope,
  y añade al carrito
- **THEN** la línea tiene `Base: Griego sin azúcar`, precio $6.00 y la misma variante que con
  "Griego clásico"

#### Scenario: Pedido con sabor especial

- **WHEN** el cliente elige "Alegría" y el sirope "Nutella" en la Barquilla, y añade al carrito
- **THEN** la línea tiene `Base: Alegría (Sabor especial)` y `Sirope: Nutella ★`, con el mismo precio
  y la misma variante que con "Griego clásico"

#### Scenario: Pedido con base opcional

- **WHEN** el cliente elige una base opcional "Griego de coco" en Mixo Hope y añade al carrito
- **THEN** la línea tiene `Base: Griego de coco`
