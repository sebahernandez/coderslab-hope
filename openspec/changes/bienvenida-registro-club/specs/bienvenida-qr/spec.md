# Spec Delta

## ADDED Requirements

### Requirement: Registro en el club

Al enviar el formulario válido, la página SHALL hacer un único `POST` JSON (`Content-Type: application/json`) a la
URL del endpoint configurada en la sección, por defecto la del formulario del club de Rosetta Market Group. La
página MUST NOT crear ni actualizar clientes de Shopify.

#### Scenario: Envío válido

- **GIVEN** un visitante con acceso completa todos los campos y marca el consentimiento
- **WHEN** pulsa el botón de registro
- **THEN** el navegador hace un único `POST` a la URL configurada con cuerpo JSON
- **AND** no se envía ningún formulario de cliente de Shopify

#### Scenario: Doble clic

- **GIVEN** hay un envío en curso
- **WHEN** el visitante vuelve a pulsar el botón
- **THEN** no se hace un segundo `POST`

### Requirement: Formato del payload del club

El cuerpo JSON SHALL contener `email`, `firstName`, `lastName` y `phone` como texto sin espacios sobrantes,
`consent: true` y un objeto `fields` con el tipo de visitante (`Local` o `Turista`) y el cumpleaños (`YYYY-MM-DD`)
bajo las claves de campo configuradas en la sección.

#### Scenario: Payload con claves por defecto

- **GIVEN** las claves de campo no se modificaron
- **WHEN** Ana García, `persona@example.com`, `+584141234567`, Local, nacida el 1990-05-20, se registra
- **THEN** el cuerpo es `{"email":"persona@example.com","firstName":"Ana","lastName":"García","phone":"+584141234567","fields":{"campo_0b09118fa30647ca95c209aeb709f21d":"Local","campo_d4388b3103084d5ebb5322fb948af40b":"1990-05-20"},"consent":true}`

#### Scenario: Claves de campo personalizadas

- **GIVEN** el comerciante cambió la clave del tipo de visitante a `campo_nuevo`
- **WHEN** un visitante Turista se registra
- **THEN** `fields` contiene `"campo_nuevo":"Turista"` y no la clave anterior

#### Scenario: Espacios alrededor de los datos

- **WHEN** el visitante escribe ` Ana ` como nombre
- **THEN** el payload lleva `"firstName":"Ana"`

### Requirement: Campos obligatorios del formulario

El formulario SHALL pedir nombre, apellido, correo, teléfono, tipo de visitante (Local o Turista), fecha de
cumpleaños y consentimiento, todos obligatorios. Con algún dato inválido, el formulario MUST NOT enviarse y SHALL
marcar cada campo inválido con un mensaje asociado y llevar el foco al primero.

#### Scenario: Campo vacío

- **WHEN** el visitante envía el formulario sin apellido
- **THEN** no se hace el `POST`
- **AND** el campo apellido queda marcado como inválido con su mensaje y recibe el foco

#### Scenario: Sin consentimiento

- **WHEN** el visitante completa todo pero no marca el consentimiento
- **THEN** no se hace el `POST` y la casilla muestra su mensaje de error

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

## REMOVED Requirements

### Requirement: Registro del cliente con etiquetas

**Reason**: Los visitantes del QR se registran ahora en el club de Rosetta Market Group y no como clientes de
Shopify.

**Migration**: Los contactos se consultan en el panel del club. El setting `customer_tags` desaparece; si hace
falta segmentar en Shopify, se importa la lista del club.
