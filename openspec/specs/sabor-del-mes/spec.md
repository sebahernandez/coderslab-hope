# Sabor del mes

## Purpose

Permite al comerciante publicar cada mes un sabor de edición limitada, administrado desde el admin
de Shopify sin tocar código, y ofrecerlo como base alternativa al yogurt griego clásico en los
armadores de Helado Hope, Mixo Hope y Barquilla. El armador de Milkshake queda fuera.

## Requirements

### Requirement: Contenido del sabor del mes administrable sin código

El sistema SHALL leer las bases opcionales y los sabores especiales desde entradas de metaobjeto
`sabor_del_mes` del admin (nombre visible "Bases y sabores"). Cada entrada SHALL tener nombre y tipo
("Base" o "Sabor especial"), y SHALL poder tener subtítulo, descripción, imagen del banner, imagen
del vaso, miniatura, orden, producto, fecha de inicio y fecha de fin. Gestionarlas SHALL requerir
solo el admin, sin tocar el tema. Una entrada sin tipo SHALL tratarse como "Sabor especial".

#### Scenario: El comerciante cambia el sabor del mes

- **WHEN** el comerciante crea en Contenido › Metaobjetos una entrada "Bases y sabores" con nombre
  "Alegría", tipo "Sabor especial", descripción e imágenes, sin fechas
- **THEN** el armador de Helado Hope y Mixo Hope muestra "Alegría" sin cambios en el código del tema

#### Scenario: El comerciante crea una base opcional

- **WHEN** el comerciante crea una entrada "Griego de coco" de tipo "Base" con miniatura y la deja
  Activa
- **THEN** los armadores muestran "Griego de coco" como opción de base, con su miniatura

#### Scenario: Imagen opcional ausente

- **WHEN** la entrada vigente no tiene imagen del vaso para el preview
- **THEN** el preview mantiene la imagen base actual del producto y el resto del sabor se muestra
  normalmente

#### Scenario: Sabores iniciales cargados

- **WHEN** se aplica este cambio en la tienda
- **THEN** existen entradas de tipo "Sabor especial" para "Dulce de leche", "Alegría" y "Navidad",
  sin restricciones de fecha

### Requirement: Selección del sabor vigente por fechas

Una entrada SHALL estar disponible para un producto cuando su estado es Activo, su producto asociado
es el producto actual o está vacío, su fecha de inicio (si existe) es anterior o igual a hoy y su
fecha de fin (si existe) es posterior o igual a hoy. Sin fecha de fin SHALL seguir disponible sin
límite. Todas las entradas disponibles SHALL mostrarse a la vez. Pasar a Borrador SHALL ocultarla sin
eliminarla, y volver a Activo SHALL mostrarla de nuevo.

#### Scenario: Sabor distinto por producto

- **WHEN** existe una entrada activa asociada a Helado Hope, otra asociada a Mixo Hope y otra sin
  producto
- **THEN** el armador de Helado Hope muestra la suya y la compartida, y el de Mixo Hope muestra la
  suya y la compartida

#### Scenario: Sabor programado a futuro

- **WHEN** existe una entrada con inicio el 1 de diciembre y la fecha actual es 3 de noviembre
- **THEN** esa entrada no se muestra hasta el 1 de diciembre

#### Scenario: Sabor sin fecha de fin

- **WHEN** la entrada "Dulce de leche" está activa, con inicio el 1 de enero y sin fecha de fin
- **THEN** sigue mostrándose en cualquier fecha posterior, incluido un cambio de mes o de temporada

#### Scenario: Sabor con período vencido

- **WHEN** la entrada "Navidad" tiene fin el 31 de diciembre y la fecha actual es 2 de enero
- **THEN** "Navidad" no se muestra, aunque su estado siga Activo

#### Scenario: Desactivar y reactivar

- **WHEN** el comerciante pasa "Alegría" a Borrador y días después la vuelve a Activo
- **THEN** "Alegría" desaparece del armador mientras está en Borrador, la entrada sigue existiendo en
  el admin, y vuelve a mostrarse al reactivarla

#### Scenario: Sin sabor vigente

- **WHEN** ninguna entrada está disponible o el comerciante desactiva las bases y sabores en la sección
- **THEN** no se muestra el banner y el selector de base ofrece solo las dos bases permanentes (ver
  capacidad `bases-helado`)

#### Scenario: Entrada forzada

- **WHEN** el comerciante elige una entrada en el setting "Forzar sabor" de la sección
- **THEN** esa entrada se muestra aunque sus fechas no estén vigentes, junto con las demás disponibles

### Requirement: Banner promocional del sabor del mes

Cuando hay al menos una entrada disponible con imagen de banner, el armador SHALL mostrar encima del
selector de base la imagen del banner completa, sin recortes. SHALL mostrar el banner de la opción
seleccionada si tiene uno y, si no, el de la primera entrada disponible con banner según el orden del
selector. El texto alternativo SHALL incluir el nombre, la descripción y, si existe, la fecha de fin
del sabor mostrado. La imagen SHALL ajustarse al ancho del armador sin desbordarse en móvil.

#### Scenario: Banner visible con sabor vigente

- **WHEN** el cliente abre /products/helado-hope con "Alegría" disponible (banner y fin el 30 de
  noviembre) y "Griego clásico" seleccionada
- **THEN** ve el banner de Alegría completo sobre el selector de base, y su texto alternativo incluye
  "Alegría", "hasta el 30 de noviembre" y la descripción

#### Scenario: Cambio de banner al elegir otro sabor

- **WHEN** están disponibles "Alegría" y "Navidad", ambas con banner, y el cliente elige "Navidad"
- **THEN** el banner mostrado pasa a ser el de Navidad

#### Scenario: Sabor sin fecha de fin en el texto alternativo

- **WHEN** el banner mostrado es de una entrada sin fecha de fin
- **THEN** el texto alternativo incluye el nombre y la descripción, sin mención a una fecha límite

#### Scenario: Banner en pantalla angosta

- **WHEN** el cliente abre el armador a 375 px de ancho
- **THEN** la imagen del banner se ve completa (sin recorte) dentro del armador y sin scroll
  horizontal

### Requirement: Sabor del mes en el armador de la Barquilla

El armador de la Barquilla SHALL mostrar siempre, antes de los siropes, "Elige la base del helado"
con las opciones definidas en la capacidad `bases-helado`, y encima el banner cuando corresponda. La
Barquilla no tiene pasos: ambos bloques SHALL estar siempre visibles, sin numeración. La vista
previa MUST NOT mostrar una insignia superpuesta al elegir un sabor especial.

#### Scenario: Banner y base visibles en la Barquilla

- **WHEN** el cliente abre /products/barquillo con una entrada disponible asociada a la Barquilla
- **THEN** ve el banner completo y, debajo, "Elige la base del helado" con "Griego clásico"
  seleccionada, seguido de "Elige tu sirope"

#### Scenario: Entradas de otros productos

- **WHEN** las únicas entradas disponibles están asociadas a Helado Hope y a Mixo Hope
- **THEN** el armador de la Barquilla no muestra banner y ofrece solo las dos bases permanentes

#### Scenario: Pedido de Barquilla con el sabor del mes

- **WHEN** el cliente elige "Alegría" y el sirope "Nutella", y añade al carrito
- **THEN** la línea tiene `Base: Alegría (Sabor especial)` y `Sirope: Nutella ★`, con el mismo precio
  y la misma variante que tendría con "Griego clásico"

#### Scenario: Reiniciar la Barquilla

- **WHEN** el cliente pulsa "Reiniciar" con "Alegría" seleccionada
- **THEN** la base vuelve a "Griego clásico" y la vista previa vuelve al cono clásico

### Requirement: Vista previa de la Barquilla con el sabor del mes

Con una base opcional o sabor especial seleccionado, la imagen principal de la Barquilla SHALL
mostrar la foto del cono con esa base y el sirope elegido, o la del cono con la base sola si no hay
sirope elegido o ese sirope no tiene foto. Si la entrada tiene fotos propias, MUST NOT mostrarse el
cono clásico. Si una foto no carga, SHALL mostrarse el mensaje de imagen no disponible de
`configurador-helado`, sin imagen de respaldo. Una base permanente SHALL usar las fotos del cono
clásico.

#### Scenario: Sabor del mes con sirope

- **WHEN** el cliente selecciona "Alegría" y luego el sirope "Nutella"
- **THEN** la imagen principal es la foto del cono con Alegría y Nutella

#### Scenario: Sabor del mes sin sirope

- **WHEN** el cliente selecciona "Alegría" sin sirope elegido, o deselecciona el sirope
- **THEN** la imagen principal es la foto del cono con Alegría solo

#### Scenario: Sirope sin foto para el sabor

- **WHEN** el cliente selecciona "Alegría" y un sirope que no tiene foto con ese sabor
- **THEN** la imagen principal es la foto del cono con Alegría solo y no la del cono clásico

#### Scenario: Volver a la base clásica en la Barquilla

- **WHEN** el cliente tiene "Alegría" y "Nutella" seleccionados y vuelve a "Griego clásico"
- **THEN** la imagen principal pasa a la foto del cono clásico con Nutella

#### Scenario: Base permanente sin azúcar en la Barquilla

- **WHEN** el cliente selecciona "Griego sin azúcar" y el sirope "Nutella"
- **THEN** la imagen principal es la foto del cono clásico con Nutella

#### Scenario: Cambiar entre dos sabores con fotos

- **WHEN** el cliente tiene "Alegría" y "Nutella" seleccionados y cambia a "Navidad", que también tiene
  fotos
- **THEN** la imagen principal pasa a la foto del cono con Navidad y Nutella

#### Scenario: Entrada sin fotos de la Barquilla

- **WHEN** la entrada disponible no tiene fotos del cono y el cliente selecciona "Alegría" y "Nutella"
- **THEN** la imagen principal es la foto del cono clásico con Nutella

#### Scenario: Foto del sabor que no carga

- **WHEN** el cliente selecciona "Alegría" y "Nutella" y la foto del cono con Alegría y Nutella responde con error
- **THEN** la vista previa muestra "Imagen no disponible en este momento" y no la foto del cono con Alegría solo ni la del cono clásico

### Requirement: Fotos de la Barquilla en la entrada del sabor del mes

La entrada del sabor del mes SHALL poder incluir, en el campo opcional `imagenes_barquilla`, la
foto del cono con el sabor solo y una foto por sirope, identificada por el id del sirope. Cambiar
las fotos de un sabor SHALL requerir solo editar la entrada, sin modificar archivos del tema. Sin
miniatura cargada, la opción del sabor SHALL usar como miniatura la foto del cono con el sabor solo.

#### Scenario: Sabor nuevo con sus fotos

- **WHEN** el comerciante crea la entrada de diciembre con sus fotos en `imagenes_barquilla`
- **THEN** el armador de la Barquilla muestra esas fotos durante la vigencia, sin cambios en el tema

#### Scenario: Miniatura del sabor

- **WHEN** la entrada vigente de la Barquilla no tiene miniatura y sí la foto del cono con el sabor
- **THEN** la opción del sabor muestra esa foto como miniatura
