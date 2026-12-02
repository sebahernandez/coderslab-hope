# Spec Delta

## ADDED Requirements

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
