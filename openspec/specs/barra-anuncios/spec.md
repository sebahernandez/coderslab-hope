# Barra de anuncios

## Purpose

Define la barra de anuncios del encabezado de Hope: cómo se muestran los mensajes del comerciante, en
marquesina animada o de forma estática, con velocidad configurable y adaptada a móvil y escritorio.

## Requirements

### Requirement: Modo de animación configurable

La sección de la barra de anuncios SHALL ofrecer un ajuste de animación con las opciones `En movimiento` y
`Estático`. El valor por defecto MUST ser `En movimiento`.

#### Scenario: Sección nueva con valores por defecto

- **WHEN** el comerciante agrega la barra de anuncios sin cambiar sus ajustes
- **THEN** el texto de los anuncios se muestra en movimiento

#### Scenario: Cambio a estático en el editor

- **WHEN** el comerciante elige `Estático` y guarda
- **THEN** la barra deja de moverse y muestra el anuncio centrado como antes del cambio

### Requirement: Marquesina continua de derecha a izquierda

En modo `En movimiento`, el texto MUST desplazarse de forma suave y continua de derecha a izquierda, en bucle
infinito y sin saltos ni huecos visibles al reiniciar el ciclo. El texto SHALL repetirse lo suficiente para
cubrir todo el ancho de la barra en todo momento.

#### Scenario: Bucle sin cortes

- **WHEN** un visitante observa la barra durante varios ciclos completos
- **THEN** el texto avanza hacia la izquierda sin detenerse, sin saltar y sin dejar espacio vacío

#### Scenario: Pantalla ancha

- **WHEN** la página se ve en un monitor de 2560 px de ancho con un solo anuncio corto
- **THEN** la barra se ve llena de repeticiones del texto de borde a borde

### Requirement: Separador entre repeticiones

En modo `En movimiento`, cada repetición de un anuncio y cada anuncio distinto MUST quedar separados por el
carácter `|` con espacio a ambos lados. El separador MUST ser decorativo y no leerse en lectores de
pantalla.

#### Scenario: Un solo anuncio repetido

- **WHEN** hay un único anuncio con el texto "Haz tu pedido online"
- **THEN** la barra muestra "Haz tu pedido online | Haz tu pedido online | …"

#### Scenario: Varios anuncios

- **WHEN** hay dos anuncios, A y B
- **THEN** la barra muestra "A | B | A | B | …" en el orden guardado en el editor

### Requirement: Velocidad configurable

En modo `En movimiento`, la sección SHALL ofrecer un ajuste de velocidad en el que un valor mayor implica
un desplazamiento más rápido. La velocidad percibida MUST ser la misma en móvil y escritorio y MUST ser
aproximadamente constante sin importar el largo del texto. El ajuste MUST ocultarse en modo `Estático`.

#### Scenario: Aumentar la velocidad

- **WHEN** el comerciante sube la velocidad y guarda
- **THEN** el texto recorre la barra más rápido que con el valor anterior

#### Scenario: Mismo ritmo en móvil

- **WHEN** la misma página se ve en un móvil de 375 px y en un escritorio de 1440 px
- **THEN** el texto avanza al mismo ritmo en píxeles por segundo en ambos

#### Scenario: Ajuste oculto en estático

- **WHEN** el modo es `Estático`
- **THEN** el editor no muestra el ajuste de velocidad de la marquesina

### Requirement: Pausa y movimiento reducido

La marquesina MUST pausarse mientras el puntero está sobre ella o mientras un enlace dentro de ella tiene
el foco del teclado, y MUST reanudarse al salir. Con la preferencia del sistema de movimiento reducido, la
barra MUST mostrarse sin animación.

#### Scenario: Pausa al pasar el puntero

- **WHEN** el visitante pasa el puntero sobre la barra en escritorio
- **THEN** el texto se detiene y se reanuda al retirar el puntero

#### Scenario: Navegación con teclado

- **WHEN** el visitante tabula hasta el enlace de WhatsApp dentro de la marquesina
- **THEN** la marquesina se detiene, el enlace queda visible con su foco y se reanuda al salir

#### Scenario: Movimiento reducido

- **WHEN** el sistema del visitante tiene activado "reducir movimiento"
- **THEN** la barra muestra el texto quieto y legible, sin desplazamiento

### Requirement: Contenido accesible sin duplicados

Las repeticiones visuales de la marquesina MUST ocultarse a los lectores de pantalla y quedar fuera del
orden de tabulación, de modo que cada anuncio se anuncie una sola vez y cada enlace se alcance con el
teclado una sola vez.

#### Scenario: Lector de pantalla

- **WHEN** un usuario de lector de pantalla recorre la barra con un solo anuncio
- **THEN** escucha el texto del anuncio una vez y no las repeticiones ni los separadores

#### Scenario: Tabulación

- **WHEN** el visitante tabula a través de la barra con un anuncio que contiene un enlace
- **THEN** el foco pasa una sola vez por ese enlace

### Requirement: Modo estático conserva el comportamiento previo

En modo `Estático`, la barra MUST comportarse como antes del cambio: un anuncio centrado y, con varios
anuncios, el deslizador con flechas y cambio automático según el ajuste de segundos existente.

#### Scenario: Varios anuncios en estático

- **WHEN** el modo es `Estático` y hay tres anuncios
- **THEN** se muestra un anuncio a la vez con flechas y cambio automático cada N segundos según el ajuste

### Requirement: Adaptación a móvil y escritorio

La barra MUST mantener una sola línea de texto sin desbordar horizontalmente la página en ningún ancho de
pantalla, tanto en modo `En movimiento` como en `Estático`, y MUST conservar el espaciado vertical
configurado.

#### Scenario: Móvil estrecho

- **WHEN** la página se ve en un móvil de 320 px de ancho en modo `En movimiento`
- **THEN** el texto se desplaza en una sola línea y la página no tiene scroll horizontal

### Requirement: Número completo de WhatsApp en el anuncio

El anuncio de pedidos de Hope MUST mostrar el número completo de WhatsApp `+58 424 794 1115` en lugar de la
palabra "aquí", y ese número MUST enlazar a una conversación de WhatsApp con `584247941115` en una pestaña
nueva.

#### Scenario: Número visible y enlazado

- **WHEN** un visitante ve la barra de anuncios
- **THEN** lee "Haz tu pedido online, entrega en todo Tucacas. +58 424 794 1115" y el número es un enlace

#### Scenario: Abrir WhatsApp

- **WHEN** el visitante toca el número
- **THEN** se abre WhatsApp en una pestaña nueva con una conversación al número 584247941115
