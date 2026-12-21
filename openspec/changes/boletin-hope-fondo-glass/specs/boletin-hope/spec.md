# Spec Delta

## ADDED Requirements

### Requirement: Imagen de fondo por breakpoint

El boletín SHALL mostrar una imagen de fondo a sangre que cubre toda la sección, con una imagen configurable para escritorio y otra para móvil (≤ 749 px). Si solo una está configurada, MUST usarse en ambos breakpoints. Sin ninguna imagen, la sección MUST mostrar un color de fondo configurable sin espacios vacíos ni imágenes rotas.

#### Scenario: Fondo en escritorio
- **GIVEN** la imagen de escritorio configurada con la foto de palmeras
- **WHEN** se consulta cualquier página a 1440 px
- **THEN** la foto cubre todo el ancho y alto de la sección sin deformarse

#### Scenario: Imagen móvil independiente
- **GIVEN** imágenes distintas configuradas para escritorio y móvil
- **WHEN** se consulta el boletín a 390 px
- **THEN** se muestra la imagen de móvil y no la de escritorio

#### Scenario: Solo una imagen configurada
- **GIVEN** solo la imagen de escritorio configurada
- **WHEN** se consulta el boletín a 390 px
- **THEN** se muestra la imagen de escritorio como fondo

#### Scenario: Sin imágenes
- **GIVEN** ninguna imagen de fondo configurada
- **WHEN** se consulta el boletín
- **THEN** la sección muestra el color de fondo configurado y el contenido sigue legible

### Requirement: Tarjeta translúcida centrada

El contenido del boletín SHALL presentarse dentro de una tarjeta centrada con relleno translúcido, desenfoque del fondo, borde sutil y esquinas redondeadas. Ancho máximo, desenfoque, color/opacidad del relleno, color del borde, radio y espaciado interno MUST ser configurables.

#### Scenario: Efecto vidrio
- **WHEN** se consulta el boletín a 1440 px con la configuración por defecto
- **THEN** la tarjeta está centrada horizontal y verticalmente, la foto se ve desenfocada a través de ella y sus esquinas son redondeadas

#### Scenario: Navegador sin desenfoque
- **GIVEN** un navegador sin soporte de `backdrop-filter`
- **WHEN** se consulta el boletín
- **THEN** la tarjeta muestra un relleno más opaco y el texto sigue legible

#### Scenario: Ajuste desde el editor
- **WHEN** el comerciante cambia el ancho máximo o el desenfoque de la tarjeta en el editor de temas
- **THEN** la vista previa refleja el nuevo valor sin recargar código

### Requirement: Contenido editable por bloques

Título, texto de apoyo y formulario SHALL ser bloques independientes que el comerciante puede editar, reordenar u ocultar. Cada bloque MUST exponer sus textos y sus colores propios; el título y el texto de apoyo MUST permitir tamaño de fuente y transformación a mayúsculas.

#### Scenario: Cambio de colores del botón
- **WHEN** el comerciante cambia el color de fondo y de texto del botón en el bloque de formulario
- **THEN** el botón "Suscribirme" se muestra con esos colores

#### Scenario: Título en mayúsculas
- **GIVEN** el título "Boletín de Hope" con la opción de mayúsculas activa
- **WHEN** se consulta el boletín
- **THEN** el título se muestra como "BOLETÍN DE HOPE" y el lector de pantalla recibe el texto original

#### Scenario: Bloque eliminado
- **GIVEN** el bloque de texto de apoyo eliminado
- **WHEN** se consulta el boletín
- **THEN** no queda un hueco vacío entre el título y el formulario

### Requirement: Composición por defecto del boletín Hope

La configuración guardada del boletín en el footer SHALL reproducir la referencia: foto de palmeras al atardecer en escritorio y móvil, título "Boletín de Hope" y texto "Recibe por correo nuestros nuevos sabores y promociones." en mayúsculas y color blanco, campo de correo claro redondeado y botón "Suscribirme" relleno en color vino integrado al campo.

#### Scenario: Referencia en escritorio
- **WHEN** se consulta la home a 1300 px
- **THEN** el boletín coincide con la imagen de referencia en composición, colores y textos

## MODIFIED Requirements

### Requirement: Contraste del campo y botón

El campo de correo SHALL distinguirse del fondo de la sección con un fondo o un borde visible. El botón de envío SHALL ser un botón relleno con el color de marca y texto legible (contraste de al menos 4.5:1), integrado dentro del campo. Sobre el fondo fotográfico, el contraste del texto de la tarjeta, del texto del campo y del botón MUST mantenerse en al menos 4.5:1 con la configuración por defecto.

#### Scenario: Campo sobre fondo rosa
- **GIVEN** el boletín sin imagen de fondo y con el color de fondo de la sección
- **WHEN** se consulta el boletín
- **THEN** el contorno del campo es visible sobre el fondo y el botón de envío se ve como un botón relleno con su texto legible

#### Scenario: Campo sobre fondo fotográfico
- **WHEN** se consulta el boletín con la foto de fondo y la configuración por defecto
- **THEN** el campo se ve como una cápsula clara distinguible de la tarjeta y el botón se ve como un botón relleno color vino con su texto legible

#### Scenario: Foco con teclado
- **WHEN** el usuario navega con Tab hasta el campo y luego hasta el botón
- **THEN** cada uno muestra un indicador de foco visible
