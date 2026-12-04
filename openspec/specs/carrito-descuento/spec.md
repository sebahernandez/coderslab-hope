# Carrito descuento

## Purpose

Define la apariencia y los estados interactivos del formulario de código de descuento dentro del cart drawer, para
que sea legible, coherente con la marca Hope y accesible con ratón, táctil y teclado.

## Requirements

### Requirement: Campo de descuento con paleta de marca en el drawer

Dentro del cart drawer, el input de código de descuento SHALL mostrarse con fondo claro (blanco), borde rosado suave
de la paleta del drawer, texto vino y placeholder vino atenuado. NO SHALL heredar los colores oscuros del esquema de
color global del drawer.

#### Scenario: Drawer abierto con el acordeón de descuento expandido

- **WHEN** el cliente abre el cart drawer y expande "Descuento"
- **THEN** el input se ve con fondo blanco, borde rosado suave y placeholder "Código de descuento" en vino atenuado
- **AND** no aparece ningún bloque gris oscuro

#### Scenario: Texto escrito legible

- **WHEN** el cliente escribe un código en el input
- **THEN** el texto se ve en vino con contraste mínimo 4.5:1 sobre el fondo del input

### Requirement: Input y botón alineados como un solo control

El input y el botón "Aplicar" SHALL tener la misma altura y radio de esquinas coherente, con el input ocupando el
ancho restante, sin desbordar el drawer en anchos móviles (desde 320 px).

#### Scenario: Alineación en escritorio y móvil

- **WHEN** el drawer se muestra en escritorio o en un viewport de 320 px de ancho
- **THEN** input y botón comparten altura y alineación vertical, y ninguno se recorta ni provoca scroll horizontal

### Requirement: Estado hover del input

Al pasar el puntero sobre el input, este SHALL dar una señal visual sutil (borde más marcado o fondo levemente
tintado) manteniendo el texto y el placeholder legibles.

#### Scenario: Hover sobre el input con texto

- **WHEN** el cliente pasa el puntero sobre el input que contiene texto
- **THEN** el borde o el fondo cambian sutilmente y el texto sigue siendo vino y legible

### Requirement: Estado de foco del input

Cuando el input recibe foco (por clic, toque o teclado), SHALL mostrar un indicador de foco visible en vino con
contraste mínimo 3:1 contra el fondo del drawer. El indicador NO SHALL ser blanco ni invisible.

#### Scenario: Foco por teclado

- **WHEN** el cliente llega al input con Tab
- **THEN** el input muestra un anillo o borde de foco vino claramente visible

#### Scenario: Foco por clic

- **WHEN** el cliente hace clic en el input para escribir
- **THEN** el input muestra el mismo indicador de foco vino

### Requirement: Estados del botón Aplicar

El botón "Aplicar" SHALL mostrar el rosa de marca en hover, un indicador de foco visible cuando se navega con
teclado y una señal de presionado al activarse, manteniendo el texto legible en cada estado.

#### Scenario: Hover sobre Aplicar

- **WHEN** el cliente pasa el puntero sobre "Aplicar"
- **THEN** el fondo cambia al rosa de marca y el texto sigue en blanco

#### Scenario: Foco por teclado en Aplicar

- **WHEN** el cliente llega a "Aplicar" con Tab
- **THEN** el botón muestra un contorno de foco visible en vino separado del borde del botón

### Requirement: Estado de error del input

Mientras el mensaje de error de descuento (código inválido o descuento de envío) esté visible, el input SHALL
mostrar un borde de error diferenciado del estado normal.

#### Scenario: Código inválido

- **WHEN** el cliente aplica un código inválido y aparece el mensaje de error
- **THEN** el input muestra borde de error
- **AND** al ocultarse el mensaje (nuevo intento válido) el input vuelve a su estado normal

### Requirement: Movimiento reducido

Las transiciones de color y borde del input y del botón SHALL desactivarse cuando el usuario tenga activa la
preferencia de movimiento reducido.

#### Scenario: prefers-reduced-motion activo

- **WHEN** el sistema operativo indica `prefers-reduced-motion: reduce`
- **THEN** los cambios de estado del input y del botón ocurren sin transición animada

### Requirement: Alcance limitado al drawer

Los cambios de apariencia SHALL aplicarse solo al formulario de descuento del cart drawer. La página de carrito
`/cart` y los demás inputs del tema NO SHALL cambiar su apariencia.

#### Scenario: Página de carrito sin cambios

- **WHEN** el cliente visita `/cart`
- **THEN** el formulario de descuento conserva su apariencia previa a este cambio
