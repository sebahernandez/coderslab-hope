# WhatsApp flotante

## Purpose

Define el botón flotante de WhatsApp de Hope: un acceso de contacto siempre visible en todas las páginas, con tarjeta de chat y burbuja de saludo, que abre una conversación con el WhatsApp de la tienda.

## Requirements

### Requirement: Presencia global en la esquina inferior

Cuando está activado, el botón MUST mostrarse fijo en la esquina inferior de la ventana en todas las páginas de la tienda, y MUST permanecer en esa posición al hacer scroll. Cuando el comerciante lo desactiva, no SHALL renderizarse.

#### Scenario: Visita a cualquier página
- **WHEN** un visitante abre el home, una página de producto, una colección o el carrito con el botón activado
- **THEN** el botón de WhatsApp aparece en la esquina inferior de la pantalla

#### Scenario: Scroll de la página
- **WHEN** el visitante hace scroll hasta el final de una página larga
- **THEN** el botón sigue visible en la misma esquina

#### Scenario: Botón desactivado
- **WHEN** el comerciante desactiva el botón en el editor de temas
- **THEN** ninguna página muestra el botón

### Requirement: Número de contacto de Hope

El botón MUST abrir una conversación con el número configurado por el comerciante, que SHALL venir precargado con el WhatsApp actual de Hope (`584247941115`). El enlace MUST usar el formato internacional sin `+`, espacios ni guiones, aunque el comerciante los escriba.

#### Scenario: Número por defecto
- **WHEN** el comerciante no cambió el número y un visitante inicia el chat
- **THEN** WhatsApp abre una conversación con +58 424 794 1115

#### Scenario: Número escrito con formato
- **WHEN** el comerciante escribe el número como `+58 424-794 1115`
- **THEN** el enlace generado apunta a `584247941115`

### Requirement: Mensaje inicial predefinido

Al iniciar el chat, WhatsApp MUST abrirse con el mensaje inicial configurado por el comerciante ya escrito. Si el mensaje está vacío, WhatsApp SHALL abrirse sin texto.

#### Scenario: Mensaje configurado
- **WHEN** el mensaje inicial es "¡Hola Hope! Quiero hacer un pedido" y el visitante inicia el chat
- **THEN** WhatsApp se abre con ese texto en el campo de escritura

#### Scenario: Mensaje vacío
- **WHEN** el mensaje inicial está vacío y el visitante inicia el chat
- **THEN** WhatsApp se abre con el campo de escritura vacío

### Requirement: Tarjeta de chat

Al pulsar el botón, MUST abrirse sobre él una tarjeta de chat con avatar, nombre y estado de la tienda, un mensaje de bienvenida y un botón para iniciar el chat. Pulsar de nuevo el botón, el botón de cierre, la tecla Escape o fuera de la tarjeta MUST cerrarla.

#### Scenario: Abrir la tarjeta
- **WHEN** el visitante pulsa el botón flotante
- **THEN** aparece la tarjeta con el nombre de Hope, el mensaje de bienvenida y el botón "Iniciar chat"

#### Scenario: Iniciar el chat desde la tarjeta
- **WHEN** el visitante pulsa "Iniciar chat"
- **THEN** WhatsApp se abre en una pestaña nueva (o en la app en móvil) con el número y el mensaje configurados

#### Scenario: Cerrar con Escape
- **WHEN** la tarjeta está abierta y el visitante pulsa Escape
- **THEN** la tarjeta se cierra y el foco vuelve al botón flotante

#### Scenario: Cerrar al pulsar fuera
- **WHEN** la tarjeta está abierta y el visitante pulsa en otra parte de la página
- **THEN** la tarjeta se cierra

### Requirement: Funcionamiento sin JavaScript

Mientras el JavaScript no ha cargado o si no está disponible, el botón MUST funcionar como enlace directo a la conversación de WhatsApp con el número y el mensaje configurados.

#### Scenario: JavaScript no disponible
- **WHEN** el visitante pulsa el botón sin JavaScript
- **THEN** se abre WhatsApp con el número y el mensaje configurados, sin pasar por la tarjeta

### Requirement: Burbuja de saludo

Si el comerciante la activa, una burbuja con un texto corto MUST aparecer junto al botón tras el retraso configurado. Al cerrarla o abrir la tarjeta, no MUST volver a mostrarse en ese navegador durante la sesión. Si el navegador no permite guardar esa preferencia, el botón SHALL seguir funcionando.

#### Scenario: Aparición tras el retraso
- **WHEN** la burbuja está activada con un retraso de 4 segundos y el visitante abre una página
- **THEN** unos 4 segundos después aparece la burbuja con el texto configurado

#### Scenario: Burbuja descartada
- **WHEN** el visitante cierra la burbuja y navega a otra página
- **THEN** la burbuja no vuelve a aparecer

#### Scenario: Burbuja desactivada
- **WHEN** el comerciante desactiva la burbuja
- **THEN** solo se muestra el botón, sin burbuja

### Requirement: Posición y visibilidad por dispositivo

El comerciante SHALL elegir si el botón va en la esquina inferior derecha o izquierda, y si se muestra en escritorio, en móvil o en ambos. Por defecto MUST mostrarse a la derecha en ambos dispositivos. En móvil el botón MUST respetar el área segura inferior de la pantalla.

#### Scenario: Valores por defecto
- **WHEN** el comerciante no cambió la posición ni la visibilidad
- **THEN** el botón aparece abajo a la derecha en escritorio y en móvil

#### Scenario: Lado izquierdo
- **WHEN** el comerciante elige la esquina izquierda
- **THEN** el botón, la tarjeta y la burbuja aparecen abajo a la izquierda

#### Scenario: Oculto en escritorio
- **WHEN** el comerciante desactiva la visibilidad en escritorio y un visitante abre la tienda en una pantalla de 1280 px
- **THEN** el botón no aparece, y sí aparece en una pantalla de 390 px

#### Scenario: iPhone con barra de inicio
- **WHEN** un visitante abre la tienda en un iPhone con indicador de inicio
- **THEN** el botón queda por encima del indicador, sin solaparse con él

### Requirement: Accesibilidad

El botón y los controles de la tarjeta y la burbuja MUST tener un nombre accesible, ser operables con teclado y mostrar foco visible. El botón MUST indicar si la tarjeta está abierta o cerrada. Con movimiento reducido activado, MUST omitirse el pulso y las animaciones de entrada.

#### Scenario: Navegación con teclado
- **WHEN** un visitante llega al botón con Tab y pulsa Enter
- **THEN** la tarjeta se abre y el botón anuncia que está expandida

#### Scenario: Movimiento reducido
- **WHEN** el sistema del visitante tiene activado "reducir movimiento"
- **THEN** el botón aparece sin pulso ni animaciones de entrada

### Requirement: Convivencia con otros elementos de la página

El botón MUST quedar por debajo del drawer del carrito, el menú móvil y los modales cuando están abiertos, y no MUST tapar los controles de compra de las páginas de producto ni de los armadores.

#### Scenario: Carrito abierto
- **WHEN** el visitante abre el drawer del carrito
- **THEN** el drawer cubre el botón de WhatsApp

#### Scenario: Armador de helado en móvil
- **WHEN** un visitante usa el armador de Helado Hope en una pantalla de 390 px
- **THEN** el botón de WhatsApp no tapa el botón de agregar al carrito
