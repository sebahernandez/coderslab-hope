# Modal descuento

## Purpose

Define el modal de captación del home que ofrece un 10% de descuento en la próxima compra a cambio de datos de contacto y consentimientos de marketing. Los datos se envían a un endpoint externo que asigna el cupón por correo.

## Requirements

### Requirement: Aparición solo en el home

El modal MUST renderizarse únicamente en la página de inicio de la tienda. Ningún otro template SHALL mostrarlo.

#### Scenario: Visita al home
- **WHEN** un visitante abre la página de inicio
- **THEN** el modal se abre automáticamente tras el retraso configurado

#### Scenario: Visita a otra página
- **WHEN** un visitante abre una página de producto, colección o carrito
- **THEN** el modal no aparece

### Requirement: Retraso de apertura configurable

El comerciante SHALL configurar cuántos segundos espera el modal antes de abrirse, contando desde que la página termina de cargar.

#### Scenario: Retraso de 5 segundos
- **WHEN** el retraso está configurado en 5 segundos y el visitante abre el home
- **THEN** el modal se abre unos 5 segundos después de cargar la página

### Requirement: Frecuencia de aparición por visitante

Si el visitante cierra el modal sin enviarlo, este MUST dejar de mostrarse durante la cantidad de días configurada. Después de un envío exitoso, MUST dejar de mostrarse en ese navegador. Si el navegador no permite guardar esa preferencia, el modal SHALL seguir funcionando.

#### Scenario: Cierre sin enviar
- **WHEN** el visitante cierra el modal y vuelve al home al día siguiente, con una frecuencia configurada de 7 días
- **THEN** el modal no aparece

#### Scenario: Frecuencia vencida
- **WHEN** el visitante cerró el modal hace más días que la frecuencia configurada y vuelve al home
- **THEN** el modal aparece de nuevo

#### Scenario: Envío exitoso previo
- **WHEN** el visitante ya envió el formulario con éxito y vuelve al home
- **THEN** el modal no aparece

### Requirement: Layout de imagen y formulario

En escritorio, el modal MUST mostrar una imagen a la izquierda y el formulario a la derecha, con el mismo ancho. En móvil MUST apilarlos, con la imagen arriba y el formulario abajo. El modal MUST quedar centrado vertical y horizontalmente en la pantalla.

#### Scenario: Escritorio
- **WHEN** el modal se abre en una pantalla de 1280 px de ancho
- **THEN** la imagen ocupa la mitad izquierda, el formulario la mitad derecha y el modal queda centrado en la pantalla

#### Scenario: Móvil
- **WHEN** el modal se abre en una pantalla de 375 px de ancho
- **THEN** la imagen se ve arriba, el formulario debajo, sin scroll horizontal, y el contenido se puede desplazar si supera la altura de la pantalla

### Requirement: Imagen configurable con placeholder

El comerciante SHALL elegir la imagen del modal. Si no hay imagen elegida, el modal MUST mostrar una imagen placeholder en ese espacio.

#### Scenario: Sin imagen
- **WHEN** el comerciante no eligió imagen
- **THEN** el modal muestra un placeholder en la columna de la imagen

### Requirement: Imagen móvil opcional

El comerciante SHALL poder elegir una imagen móvil opcional, que MUST mostrarse por debajo de 750 px en lugar de la imagen principal. El navegador MUST descargar solo la imagen que corresponde al ancho de pantalla. Si no hay imagen móvil, en móvil se usa la imagen principal recortada.

#### Scenario: Con imagen móvil
- **WHEN** hay imagen principal e imagen móvil y el modal se abre a 375 px
- **THEN** se ve la imagen móvil arriba del formulario

#### Scenario: Sin imagen móvil
- **WHEN** solo hay imagen principal y el modal se abre a 375 px
- **THEN** se ve la imagen principal recortada en 16:9

#### Scenario: Solo imagen móvil
- **WHEN** solo hay imagen móvil y el modal se abre a 1280 px
- **THEN** la columna de imagen muestra el placeholder y la imagen móvil no se descarga

### Requirement: Medidas de imagen recomendadas

Cada ajuste de imagen MUST mostrar su medida recomendada como ayuda en el editor: 1200 × 1600 px (3:4 vertical) para la imagen principal y 1200 × 675 px (16:9 horizontal) para la imagen móvil. Ambas MUST recortarse centradas para llenar su espacio sin deformarse.

#### Scenario: Ayuda en el editor
- **WHEN** el comerciante abre los ajustes de imagen de la sección
- **THEN** ve "Recomendado: 1200 × 1600 px" en Imagen y "Recomendado: 1200 × 675 px" en Imagen móvil

#### Scenario: Imagen de escritorio sin recompresión
- **WHEN** el comerciante sube un AVIF de 55 KB como imagen principal y el modal se abre en un navegador con soporte AVIF
- **THEN** el navegador descarga ese mismo archivo de 55 KB, sin redimensionar ni recomprimir

#### Scenario: Imagen con otra proporción
- **WHEN** el comerciante sube una imagen cuadrada como imagen principal
- **THEN** la imagen llena la columna recortada al centro, sin deformarse ni dejar huecos

### Requirement: Campos del formulario

El formulario MUST pedir Nombre, Apellido, ¿Local o turista? (opciones Local y Turista), Fecha de cumpleaños, Teléfono y Correo electrónico. Todos son obligatorios y cada uno MUST tener una etiqueta visible asociada.

#### Scenario: Campo vacío
- **WHEN** el visitante intenta enviar el formulario con el Apellido vacío
- **THEN** el envío no se realiza y el campo Apellido se marca con un mensaje de error

#### Scenario: Correo inválido
- **WHEN** el visitante escribe "ana@" en Correo electrónico e intenta enviar
- **THEN** el envío no se realiza y se informa que el correo no es válido

### Requirement: Consentimientos independientes

El formulario MUST incluir dos casillas independientes: recibir información por mail y recibir información por SMS. Ambas MUST estar desmarcadas por defecto y SHALL ser opcionales para enviar el formulario.

#### Scenario: Solo SMS
- **WHEN** el visitante marca solo la casilla de SMS y envía
- **THEN** el envío registra consentimiento de SMS verdadero y de mail falso

#### Scenario: Sin consentimientos
- **WHEN** el visitante no marca ninguna casilla y envía un formulario válido
- **THEN** el envío se realiza con ambos consentimientos en falso

### Requirement: Envío al endpoint externo

Al enviar un formulario válido, el modal MUST hacer un POST JSON a la URL configurada con `email`, `firstName`, `lastName`, `phone`, `birthday` (`YYYY-MM-DD`), `fields.local_o_turista` (`Local` o `Turista`), `emailConsent` y `smsConsent`.

#### Scenario: Payload enviado
- **WHEN** el visitante completa todos los campos, elige Turista, marca la casilla de mail y envía
- **THEN** el endpoint recibe un JSON con esos valores, `fields.local_o_turista: "Turista"`, `emailConsent: true` y `smsConsent: false`

### Requirement: Estados de envío

Durante el envío, el botón MUST deshabilitarse y mostrar un estado de carga. Si la respuesta es 2xx y su JSON trae `couponCode`, el formulario SHALL reemplazarse, en la misma ventana, por un título de felicitación, el código del cupón y un botón para copiarlo. Si la respuesta 2xx no trae `couponCode`, MUST mostrarse el mensaje de éxito de respaldo. Si hay un error o la espera supera el tiempo límite, MUST mostrarse un error y conservarse los datos para reintentar.

#### Scenario: Éxito con cupón
- **WHEN** el endpoint responde 202 con `{"couponCode":"BIENVENIDA10"}`
- **THEN** el modal muestra "¡Felicidades, ya tienes tu descuento!", el código BIENVENIDA10 y el botón "Copiar código"

#### Scenario: Copiar el cupón
- **WHEN** el visitante pulsa "Copiar código"
- **THEN** el código queda en el portapapeles y el botón muestra "¡Copiado!" durante unos segundos

#### Scenario: Éxito sin cupón
- **WHEN** el endpoint responde 2xx sin `couponCode`
- **THEN** el modal muestra el mensaje de éxito de respaldo configurado

#### Scenario: Error de red
- **WHEN** el endpoint no responde o responde 500
- **THEN** el modal muestra un mensaje de error, los campos conservan sus valores y el visitante puede volver a enviar

#### Scenario: Doble clic
- **WHEN** el visitante hace doble clic en enviar
- **THEN** se realiza un solo envío

### Requirement: Endpoint no configurado

Si la URL del endpoint está vacía, el modal MUST NOT abrirse en la tienda en vivo. En el editor de temas SHALL mostrar un aviso de que falta configurar la URL.

#### Scenario: URL vacía en la tienda
- **WHEN** la URL del endpoint está vacía y un visitante abre el home
- **THEN** el modal no aparece

### Requirement: Cierre accesible

El modal MUST cerrarse con su botón de cierre, con la tecla Escape y con un clic fuera del contenido. Al abrirse, el foco MUST quedar dentro del modal y, al cerrarse, volver a la página. Los mensajes de error y éxito MUST anunciarse a lectores de pantalla.

#### Scenario: Escape
- **WHEN** el modal está abierto y el visitante presiona Escape
- **THEN** el modal se cierra y se registra el cierre para la frecuencia de aparición

#### Scenario: Botón de cierre con nombre
- **WHEN** un lector de pantalla recorre el modal
- **THEN** el botón de cierre se anuncia con un nombre como "Cerrar"

### Requirement: Contenido editable

El título, el subtítulo, las etiquetas de los campos y de las casillas, el texto del botón y los mensajes de éxito y error SHALL ser ajustes editables de la sección.

#### Scenario: Cambiar título
- **WHEN** el comerciante cambia el título a "¡10% para ti!"
- **THEN** el modal muestra ese título
