# Spec Delta

## Purpose

Define la landing privada de bienvenida a la que se llega por el QR del local: cómo se controla el acceso sin
exponer el secreto, cómo registra al cliente y cómo se mantiene fuera de los buscadores.

## ADDED Requirements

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

### Requirement: Registro del cliente con etiquetas

El formulario SHALL crear o actualizar el cliente de Shopify con nombre y correo, suscribirlo y aplicarle las
etiquetas configuradas (por defecto `qr-local`), mostrando estados de éxito y error accesibles.

#### Scenario: Registro exitoso

- **WHEN** un visitante con acceso envía nombre y correo válidos
- **THEN** Shopify registra al cliente con la etiqueta `qr-local` y la página muestra el mensaje de éxito

#### Scenario: Correo inválido

- **WHEN** el visitante envía un correo rechazado por Shopify
- **THEN** se muestra el mensaje de error con el detalle y el campo de correo queda marcado como inválido
