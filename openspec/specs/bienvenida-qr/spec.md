# bienvenida-qr Specification

## Purpose
Define la landing privada de bienvenida a la que se llega por el QR del local: cómo se controla el acceso sin
exponer el secreto, cómo registra al cliente y cómo se mantiene fuera de los buscadores.

## Requirements

### Requirement: Acceso por hash del token

La sección SHALL permitir configurar un hash SHA-256 (64 caracteres hexadecimales) del token de acceso. Cuando el
hash está configurado, el visitante SHALL acceder solo si el SHA-256 del parámetro `?t=` de la URL coincide con él;
en otro caso SHALL ser redirigido al inicio de la tienda.

#### Scenario: Token correcto

- **GIVEN** la sección tiene configurado el SHA-256 de `hope-local-2026`
- **WHEN** un visitante abre la página con `?t=hope-local-2026`
- **THEN** ve el formulario de bienvenida y no es redirigido

#### Scenario: Token incorrecto

- **GIVEN** la sección tiene un hash configurado
- **WHEN** un visitante abre la página con `?t=otro-valor`
- **THEN** es redirigido al inicio de la tienda

#### Scenario: Sin parámetro de token

- **GIVEN** la sección tiene un hash configurado y el visitante no tiene acceso recordado
- **WHEN** abre la página sin `?t=`
- **THEN** es redirigido al inicio de la tienda

#### Scenario: Comparación sin distinguir mayúsculas en el hash

- **GIVEN** el hash se pegó en mayúsculas o con espacios alrededor
- **WHEN** un visitante abre la página con el token correcto
- **THEN** accede igual que con el hash en minúsculas

### Requirement: El token en claro nunca se expone

El token de acceso en texto plano MUST NOT aparecer en el HTML servido, en los archivos del tema, en la plantilla
JSON ni en el almacenamiento del navegador. Solo el hash SHALL estar presente en la página.

#### Scenario: Inspección del código fuente

- **GIVEN** la sección tiene configurado el hash de un token
- **WHEN** alguien abre "ver código fuente" de la página
- **THEN** encuentra a lo sumo el hash de 64 caracteres y no el token

#### Scenario: Inspección del almacenamiento de sesión

- **WHEN** un visitante entró con el token correcto
- **THEN** `sessionStorage` contiene el hash como marca de acceso y no el token

### Requirement: Acceso recordado durante la sesión

Tras un acceso válido, la página SHALL seguir accesible sin `?t=` durante la misma sesión del navegador, para que
la recarga posterior al envío del formulario (que pierde el parámetro) no redirija al visitante. Si el
almacenamiento de sesión no está disponible, el acceso con `?t=` SHALL seguir funcionando.

#### Scenario: Recarga tras enviar el formulario

- **GIVEN** el visitante entró con el token correcto
- **WHEN** envía el formulario y Shopify recarga la página sin `?t=`
- **THEN** ve el mensaje de éxito y no es redirigido

#### Scenario: Cambio de hash invalida el acceso recordado

- **GIVEN** un visitante tiene acceso recordado con el hash anterior
- **WHEN** el comerciante configura un hash nuevo y el visitante recarga sin `?t=`
- **THEN** es redirigido al inicio

#### Scenario: Navegación privada sin almacenamiento

- **GIVEN** `sessionStorage` lanza error al escribir
- **WHEN** el visitante abre la página con el token correcto
- **THEN** ve el formulario sin errores visibles

### Requirement: Puerta desactivada sin hash válido

Si el hash está vacío, la página SHALL ser accesible sin token. Si el valor configurado no es un SHA-256
hexadecimal válido, la sección MUST NOT bloquear a los visitantes y SHALL mostrar un aviso solo en el editor de
temas.

#### Scenario: Hash vacío

- **WHEN** el setting de hash está vacío
- **THEN** cualquier visitante ve el formulario sin necesidad de `?t=`

#### Scenario: Hash mal formado

- **GIVEN** el setting contiene `abc123` (no son 64 caracteres hex)
- **WHEN** se abre la página en el storefront
- **THEN** no hay redirección ni validación de token
- **AND** en el editor de temas se muestra un aviso de hash inválido

#### Scenario: Editor de temas

- **GIVEN** la sección tiene un hash válido
- **WHEN** el comerciante abre la página en el editor de temas
- **THEN** no se aplica la validación ni la redirección

### Requirement: Página excluida de buscadores

Toda página renderizada con la plantilla `page.bienvenida` SHALL emitir `<meta name="robots" content="noindex,
nofollow">` en el `<head>`, sin depender de que la página tenga el metafield `seo.hidden`.

#### Scenario: Plantilla de bienvenida

- **WHEN** se solicita una página asignada a la plantilla `page.bienvenida`
- **THEN** el `<head>` contiene `<meta name="robots" content="noindex, nofollow">` exactamente una vez

#### Scenario: Otras páginas

- **WHEN** se solicita una página con otra plantilla (por ejemplo `page` o `page.contact`)
- **THEN** no se agrega esa meta robots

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

### Requirement: Selector de fecha de cumpleaños

La fecha de cumpleaños SHALL pedirse con tres listas (día, mes y año) en lugar del selector de calendario nativo, y
SHALL validarse como un solo campo. La lista de años SHALL ir del año actual hacia atrás, cubriendo 100 años. Los
nombres de los meses y los textos de las tres listas SHALL ser editables desde el editor de temas.

#### Scenario: Cumpleaños incompleto

- **WHEN** el visitante elige día y mes pero no el año y envía el formulario
- **THEN** no se hace el `POST`, la fecha se marca como obligatoria y el foco va a la lista del año

#### Scenario: Fecha imposible

- **WHEN** el visitante elige 31, Febrero y 1990
- **THEN** no se hace el `POST` y la fecha se marca como inválida

#### Scenario: Cumpleaños completo

- **WHEN** el visitante elige 5, Marzo y 1990
- **THEN** el payload lleva el cumpleaños como `1990-03-05`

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
