# Estructura del footer

## Purpose

Define la composición del footer de Hope: orden de las columnas informativas, separación con la zona de políticas y color de fondo, en escritorio y móvil.

## Requirements

### Requirement: Orden de columnas del footer

La fila principal del footer SHALL mostrar, de izquierda a derecha en escritorio, cuatro columnas: marca (logo y texto), menú principal, Ubicación con Horario debajo en la misma columna, y Medios de pago. En móvil las columnas SHALL apilarse en ese mismo orden de lectura.

#### Scenario: Escritorio
- **WHEN** se consulta el footer a 1440 px
- **THEN** se ven en una fila marca, menú, Ubicación/Horario y Medios de pago, en ese orden

#### Scenario: Móvil
- **WHEN** se consulta el footer a 390 px
- **THEN** las columnas se apilan en el orden marca, menú, Ubicación/Horario, Medios de pago, sin desbordamiento horizontal

### Requirement: Contenido conservado

La reorganización MUST conservar los enlaces del menú, el texto de marca, la dirección, el texto de horarios y los medios de pago con sus imágenes y nombres tal como estaban configurados.

#### Scenario: Enlaces del menú
- **WHEN** se consulta el footer después del cambio
- **THEN** el menú muestra los mismos enlaces que antes (Inicio, ¿Cómo comprar?, Productos, Contacto) apuntando a las mismas URLs

### Requirement: Divisor y zona de políticas

Bajo la fila principal el footer SHALL mostrar un divisor horizontal de ancho completo y, debajo, la lista de políticas de la tienda. En escritorio las políticas SHALL distribuirse a lo ancho del contenido; en móvil SHALL ajustarse en varias líneas centradas sin desbordamiento.

#### Scenario: Políticas en escritorio
- **WHEN** se consulta el footer a 1440 px con seis políticas publicadas
- **THEN** las seis aparecen en una línea bajo el divisor, distribuidas entre el borde izquierdo y derecho del contenido

### Requirement: Fondo blanco

El footer completo SHALL tener fondo blanco, manteniendo los títulos y enlaces en el color vino de la marca y el texto informativo legible sobre blanco.

#### Scenario: Color de fondo
- **WHEN** se consulta el footer
- **THEN** todo el footer, incluida la zona de políticas, tiene fondo blanco

### Requirement: Alineación lateral con el navbar

El contenido del footer (fila de columnas y zona de políticas) SHALL comenzar en la misma línea vertical que el inicio del contenido del navbar (logo) y terminar en la misma línea que el final del contenido del navbar (íconos), con una tolerancia de 2 px. El divisor del footer SHALL mantenerse al ancho exterior de la isla del navbar.

#### Scenario: Escritorio con isla de vidrio
- **GIVEN** el encabezado con isla de vidrio y padding lateral de 20 px
- **WHEN** se consulta una página a 1440 px
- **THEN** el borde izquierdo del logo del footer coincide (±2 px) con el borde izquierdo del logo del navbar
- **AND** el borde derecho del área de contenido del footer coincide (±2 px) con el borde derecho del área de contenido del navbar
- **AND** el divisor del footer va de borde a borde de la isla del navbar

#### Scenario: Móvil con isla de vidrio
- **WHEN** se consulta una página a 390 px
- **THEN** el borde izquierdo del contenido del footer coincide (±2 px) con el borde izquierdo del contenido del navbar móvil
- **AND** no hay desbordamiento horizontal

#### Scenario: El comerciante cambia el padding lateral del encabezado
- **GIVEN** el padding lateral del encabezado cambia de 20 px a 32 px en el editor
- **WHEN** se consulta una página a 1440 px
- **THEN** el contenido del footer se desplaza junto con el del navbar y sigue alineado (±2 px)

#### Scenario: Encabezado sin isla ni espaciado personalizado
- **GIVEN** el encabezado sin isla de vidrio y sin espaciado personalizado
- **WHEN** se consulta el footer
- **THEN** el contenido del footer conserva la alineación al ancho de página que tenía antes del cambio
