# Proposal

## Why

En escritorio el navbar es una "isla" de vidrio cuyo contenido (logo a la izquierda, íconos a la derecha) queda 20 px hacia adentro del borde de la isla. El footer, en cambio, pega su contenido al borde del ancho de página: el logo del footer arranca 20 px más a la izquierda que el logo del navbar y los medios de pago terminan más a la derecha que el carrito. Visualmente la página no comparte un mismo eje lateral.

## What Changes

- El contenido del footer (fila de columnas y zona de políticas) SHALL arrancar y terminar en las mismas líneas verticales que el contenido del navbar (logo e íconos), en escritorio y en móvil.
- El divisor horizontal del footer se mantiene al ancho exterior de la isla del navbar (borde a borde del ancho de página).
- El inset del footer se deriva de la configuración del encabezado (padding lateral de la isla y margen flotante en móvil), de modo que si el comerciante cambia esos valores en el editor, el footer siga alineado sin tocar el footer.
- Si el encabezado no usa la isla de vidrio ni espaciado personalizado, el footer conserva su alineación actual (inset 0).

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `footer-estructura`: se agrega el requisito de alineación lateral del contenido del footer con el contenido del navbar.

## Impact

- `sections/header.liquid`: publica el inset lateral del contenido del navbar como variable CSS global.
- `sections/footer.liquid`: consume esa variable para el padding lateral de la fila de columnas y de la zona de políticas, sin afectar al divisor.
- Sin cambios de schema ni de datos guardados (`sections/footer-group.json`, `sections/header-group.json` intactos).
