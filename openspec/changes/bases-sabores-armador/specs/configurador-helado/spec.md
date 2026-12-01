# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Flujo de armado en tres pasos`
- TO: `### Requirement: Flujo de armado en cuatro pasos`

## MODIFIED Requirements

### Requirement: Flujo de armado en cuatro pasos

El sistema SHALL guiar el armado en cuatro pasos ordenados: (1) elegir la base del helado, (2)
elegir tamaño, (3) elegir toppings, (4) elegir sirope. La base y el tamaño SHALL ser de selección
única; toppings y siropes SHALL ser de selección múltiple. El paso de base SHALL mostrarse siempre,
haya o no bases opcionales o sabores especiales disponibles (ver capacidades `bases-helado` y
`sabor-del-mes`).

#### Scenario: Recorrido de los tres pasos

- **WHEN** el cliente abre el armador y no hay bases opcionales ni sabores especiales disponibles
- **THEN** ve "1 · Elige la base del helado" (con las dos bases permanentes), "2 · Elige tu tamaño",
  "3 · Elige tus toppings" y "4 · Elige tu sirope" en ese orden, y el indicador móvil muestra
  "Paso 1 de 4"

#### Scenario: Recorrido de cuatro pasos con sabor del mes

- **WHEN** el cliente abre el armador y hay sabores especiales disponibles
- **THEN** ve los mismos cuatro pasos y el paso de base incluye, además de las permanentes, los
  sabores disponibles

#### Scenario: Aplica por igual a Helado Hope y Mixo Hope

- **WHEN** el armador se sirve para Helado Hope o para Mixo Hope (misma sección `custom-product-v2`)
- **THEN** el flujo de cuatro pasos es idéntico, diferenciándose solo la tabla de precios base del
  producto y las entradas asociadas a cada producto

### Requirement: Etiqueta dinámica del botón de avanzar de paso

En la vista móvil, el botón que avanza de paso en el wizard v2 SHALL mostrar el número del paso al
que lleva ("Continuar paso 2", "Continuar paso 3") en vez de un texto genérico, actualizándose junto
con el resto del estado del wizard cada vez que cambia el paso activo, incluida la carga inicial.

#### Scenario: Etiqueta al iniciar el armador (paso 1 de 3)

- **WHEN** el cliente abre el armador y ve el paso 1 de 4 (base)
- **THEN** el botón de avanzar muestra el texto "Continuar paso 2"

#### Scenario: Etiqueta al avanzar al paso 2 de 3

- **WHEN** el cliente presiona el botón de avanzar desde el paso 1 (base) y llega al paso 2 de 4
  (tamaño)
- **THEN** el botón de avanzar muestra el texto "Continuar paso 3"

#### Scenario: Botón de avanzar oculto en el último paso

- **WHEN** el cliente llega al último paso (sirope), el 4 de 4
- **THEN** el botón de avanzar no se muestra (solo aparecen "Atrás" y "Añadir al carrito"), por lo que
  no hay una etiqueta que apunte a un paso inexistente

#### Scenario: Etiquetas con cuatro pasos

- **WHEN** el cliente está en el paso 3 de 4 (toppings)
- **THEN** el botón de avanzar muestra "Continuar paso 4"
