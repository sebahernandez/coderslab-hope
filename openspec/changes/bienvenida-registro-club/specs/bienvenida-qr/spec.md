# Spec Delta

## ADDED Requirements

### Requirement: Registro en el club

Al enviar el formulario válido, la página SHALL hacer un único `POST` JSON (`Content-Type: application/json`) a la
URL del endpoint configurada en la sección, por defecto la del formulario del club de Rosetta Market Group. La
página MUST NOT crear ni actualizar clientes de Shopify.

#### Scenario: Envío válido

- **GIVEN** un visitante con acceso completa todos los campos obligatorios y marca al menos un canal
- **WHEN** pulsa el botón de registro
- **THEN** el navegador hace un único `POST` a la URL configurada con cuerpo JSON
- **AND** no se envía ningún formulario de cliente de Shopify

#### Scenario: Doble clic

- **GIVEN** hay un envío en curso
- **WHEN** el visitante vuelve a pulsar el botón
- **THEN** no se hace un segundo `POST`

### Requirement: Formato del payload del club

El cuerpo JSON SHALL contener `email`, `firstName`, `lastName` y `phone` como texto sin espacios sobrantes, un
objeto `fields` con el tipo de visitante (`Local` o `Turista`) y el cumpleaños (`YYYY-MM-DD`) bajo las claves de
campo configuradas en la sección, y `consent`: `true` si se marcó al menos un canal de promociones, `false` si no.

#### Scenario: Payload con claves por defecto

- **GIVEN** las claves de campo no se modificaron y el visitante marcó el canal WhatsApp
- **WHEN** Ana García, `persona@example.com`, `+584141234567`, Local, nacida el 1990-05-20, se registra
- **THEN** el cuerpo es `{"email":"persona@example.com","firstName":"Ana","lastName":"García","phone":"+584141234567","fields":{"campo_0b09118fa30647ca95c209aeb709f21d":"Local","campo_d4388b3103084d5ebb5322fb948af40b":"1990-05-20"},"consent":true}`

#### Scenario: Sin canales marcados

- **GIVEN** el visitante completa los campos obligatorios y no marca WhatsApp ni correo
- **WHEN** envía el formulario
- **THEN** el cuerpo lleva `"consent":false`

#### Scenario: Ambos canales marcados

- **WHEN** el visitante marca WhatsApp y correo electrónico
- **THEN** el cuerpo lleva `"consent":true` una sola vez y ningún campo adicional por canal

#### Scenario: Claves de campo personalizadas

- **GIVEN** el comerciante cambió la clave del tipo de visitante a `campo_nuevo`
- **WHEN** un visitante Turista se registra
- **THEN** `fields` contiene `"campo_nuevo":"Turista"` y no la clave anterior

#### Scenario: Espacios alrededor de los datos

- **WHEN** el visitante escribe ` Ana ` como nombre
- **THEN** el payload lleva `"firstName":"Ana"`

### Requirement: Campos obligatorios del formulario

El formulario SHALL pedir nombre, apellido, tipo de visitante (Local o Turista), fecha de cumpleaños, teléfono y
correo, todos obligatorios. Con algún dato inválido, el formulario MUST NOT enviarse y SHALL marcar cada campo
inválido con un mensaje asociado y llevar el foco al primero.

#### Scenario: Campo vacío

- **WHEN** el visitante envía el formulario sin apellido
- **THEN** no se hace el `POST`
- **AND** el campo apellido queda marcado como inválido con su mensaje y recibe el foco

#### Scenario: Canales opcionales

- **WHEN** el visitante completa los campos obligatorios sin marcar ningún canal
- **THEN** no aparece ningún error de campo y el formulario se envía

#### Scenario: Correo mal formado

- **WHEN** el visitante escribe `ana@` como correo
- **THEN** no se hace el `POST` y el correo se marca como inválido

#### Scenario: Teléfono con caracteres no permitidos

- **WHEN** el visitante escribe `abc123` como teléfono
- **THEN** no se hace el `POST` y el teléfono se marca como inválido

#### Scenario: Cumpleaños en el futuro

- **WHEN** el visitante elige una fecha de cumpleaños posterior a hoy
- **THEN** no se hace el `POST` y la fecha se marca como inválida

#### Scenario: Corrección de un campo

- **GIVEN** el apellido está marcado como inválido
- **WHEN** el visitante lo completa
- **THEN** el mensaje de error del apellido desaparece

### Requirement: Estados del envío

Durante el envío el botón SHALL quedar deshabilitado e indicar que se está enviando. Ante una respuesta 2xx la
página SHALL reemplazar el formulario por el mensaje de éxito configurado sin recargar. Ante error de red, tiempo
agotado o respuesta no 2xx SHALL mostrar el mensaje de error configurado y conservar los datos escritos.

#### Scenario: Respuesta exitosa

- **WHEN** el endpoint responde 201
- **THEN** se oculta el formulario, se muestra el mensaje de éxito y el foco va a ese mensaje
- **AND** la URL no cambia ni la página se recarga

#### Scenario: Error de validación del club

- **WHEN** el endpoint responde 409 o 422 con `{"error":"Este correo ya está registrado"}`
- **THEN** se muestra ese texto como error, el formulario sigue visible y los datos se conservan

#### Scenario: El club exige consentimiento

- **WHEN** el endpoint responde 400 con `{"message":"Confirma que quieres recibir promociones."}`
- **THEN** se muestra ese texto como error y los datos se conservan

#### Scenario: Error del servidor

- **WHEN** el endpoint responde 500, 401 o un cuerpo que no es JSON
- **THEN** se muestra el mensaje de error genérico configurado, sin detalles técnicos

#### Scenario: Sin conexión o tiempo agotado

- **WHEN** la petición falla por red o no responde en 10 segundos
- **THEN** se muestra el mensaje de error genérico y el botón vuelve a estar disponible

#### Scenario: Anuncio a lectores de pantalla

- **WHEN** aparece el mensaje de éxito o de error
- **THEN** se anuncia una sola vez a través de una región viva

### Requirement: Endpoint configurable

La URL del endpoint y las claves de los campos personalizados SHALL ser settings de la sección. Si la URL está
vacía o no usa `https`, el formulario MUST NOT enviar datos; en el editor de temas SHALL mostrarse un aviso y en el
storefront el error genérico al intentar enviar.

#### Scenario: URL vacía en el editor

- **GIVEN** el setting de URL está vacío
- **WHEN** el comerciante abre la sección en el editor de temas
- **THEN** ve un aviso de que falta configurar el endpoint

#### Scenario: URL vacía en el storefront

- **GIVEN** el setting de URL está vacío
- **WHEN** un visitante envía el formulario válido
- **THEN** no se hace ninguna petición y se muestra el mensaje de error genérico

### Requirement: Canales de promociones opcionales

El formulario SHALL ofrecer dos casillas opcionales, "WhatsApp" y "correo electrónico", agrupadas bajo un título,
seguidas de un texto legal asociado al grupo y del enlace a la política de privacidad. Ninguna casilla viene marcada.

#### Scenario: Estado inicial

- **WHEN** se abre la página
- **THEN** las dos casillas están desmarcadas y el grupo tiene un nombre accesible igual a su título

#### Scenario: Enlace de privacidad sin URL

- **GIVEN** el setting de URL de privacidad está vacío
- **WHEN** se abre la página en el storefront
- **THEN** el enlace no se muestra
- **AND** en el editor de temas sí se muestra para poder configurarlo

### Requirement: Diseño de la página de bienvenida

La sección SHALL ocupar el ancho de página del tema y mostrar un banner con imagen, un panel con título, texto e
imagen, y una tarjeta con el formulario. Desde 750 px el panel y la tarjeta SHALL ir en dos columnas; por debajo,
apilados en el orden banner, panel, formulario.

#### Scenario: Escritorio

- **WHEN** la página se ve a 1280 px de ancho
- **THEN** el banner ocupa el ancho de página y debajo el panel y la tarjeta van lado a lado

#### Scenario: Móvil

- **WHEN** la página se ve a 390 px de ancho
- **THEN** banner, panel y formulario se apilan en ese orden sin desbordar horizontalmente

#### Scenario: Imagen de banner para móvil

- **GIVEN** hay imagen de banner de escritorio y de móvil
- **WHEN** la página se ve por debajo de 750 px
- **THEN** se muestra la imagen de móvil; si no hay imagen de móvil, se usa la de escritorio

### Requirement: Contenido editable

Las imágenes, los textos y los colores de la sección SHALL ser editables desde el editor de temas. Una imagen sin
asignar SHALL mostrar un placeholder de Shopify en su lugar.

#### Scenario: Imagen vacía

- **GIVEN** el panel no tiene imagen asignada
- **WHEN** se abre la página
- **THEN** en su lugar se ve un placeholder y el diseño no se rompe

#### Scenario: Cambio de color de acento

- **WHEN** el comerciante cambia el color de acento
- **THEN** cambian el botón, el enlace de privacidad, el foco y las casillas y radios marcados

## REMOVED Requirements

### Requirement: Registro del cliente con etiquetas

**Reason**: Los visitantes del QR se registran ahora en el club de Rosetta Market Group y no como clientes de
Shopify.

**Migration**: Los contactos se consultan en el panel del club. El setting `customer_tags` desaparece; si hace
falta segmentar en Shopify, se importa la lista del club.
