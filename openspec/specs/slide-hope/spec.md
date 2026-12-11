# Slide Hope

## Purpose

Define cómo la sección Slide Hope muestra banners de imagen, fijos o en carrusel, con imágenes independientes para móvil y escritorio, ancho, altura y encaje configurables por imagen y bordes siempre redondeados.

## Requirements

### Requirement: Modo fijo o carrusel

La sección SHALL ofrecer un ajuste de modo con dos valores: "Slide" y "Fija". En modo "Fija" SHALL renderizarse solo el primer bloque de imagen, sin flechas, paginación ni autoplay. En modo "Slide" SHALL renderizarse todos los bloques como un carrusel navegable cuyas diapositivas ocupan el mismo lugar y cambian mediante fundido, sin desplazamiento horizontal.

#### Scenario: Modo fija con varios bloques
- **WHEN** el comerciante elige "Fija" y la sección tiene 3 bloques de imagen
- **THEN** solo se muestra la imagen del primer bloque y no aparecen flechas ni puntos de paginación

#### Scenario: Modo slide con varios bloques
- **WHEN** el comerciante elige "Slide" y la sección tiene 3 bloques
- **THEN** se muestra un carrusel con 3 diapositivas navegables con flechas, paginación y gesto de deslizamiento táctil o arrastre con el mouse

#### Scenario: Modo slide con un solo bloque
- **WHEN** el modo es "Slide" y hay un único bloque
- **THEN** la imagen se muestra sin flechas ni paginación

#### Scenario: Sin desplazamiento horizontal al navegar
- **WHEN** el visitante pasa a la siguiente diapositiva en modo "Slide"
- **THEN** ninguna imagen se mueve lateralmente; la nueva aparece en la misma posición que la anterior

### Requirement: Autoplay opcional del carrusel

En modo "Slide", la sección SHALL permitir activar el avance automático con una velocidad configurable en segundos. El avance automático SHALL estar desactivado por defecto. El ritmo SHALL ser uniforme desde la carga de la página: la primera diapositiva SHALL permanecer completamente visible el mismo tiempo que las demás, contado desde que se muestra en pantalla. Un avance automático SHALL NOT fundirse hacia una imagen que aún no está disponible.

#### Scenario: Autoplay activo
- **WHEN** el autoplay está activado a 5 s y hay más de un bloque
- **THEN** el carrusel avanza a la siguiente diapositiva cada 5 s

#### Scenario: Primer cambio con el mismo ritmo
- **WHEN** la página carga con autoplay a 3 s y fundido de 0,6 s
- **THEN** la primera diapositiva permanece completamente visible unos 2,4 s desde que se muestra, igual que las siguientes (tolerancia de 0,3 s), y los cambios posteriores ocurren cada 3 s

#### Scenario: El carrusel se activa tarde
- **WHEN** el carrusel queda operativo cuando la primera diapositiva ya superó su tiempo de permanencia
- **THEN** avanza a la segunda diapositiva sin esperar otro intervalo completo, y continúa con el ritmo configurado

#### Scenario: Imagen siguiente aún no disponible
- **WHEN** vence el tiempo de la diapositiva actual y la imagen de la siguiente no terminó de cargar
- **THEN** el carrusel espera a que esté disponible, hasta un límite de espera, antes de iniciar el fundido, y no muestra un fundido hacia un espacio vacío

#### Scenario: Página cargada en segundo plano
- **WHEN** la página carga en una pestaña que no está visible y el visitante la abre después
- **THEN** la primera diapositiva cuenta su tiempo desde que la pestaña es visible, sin avanzar de golpe al mostrarse

#### Scenario: Pausa antes del primer cambio
- **WHEN** el visitante pausa el carrusel, pasa el puntero sobre él o enfoca un control antes del primer cambio
- **THEN** el carrusel no avanza mientras dure la pausa y al reanudar aplica el intervalo configurado

### Requirement: Paginación opcional por dispositivo

En modo "Slide", la sección SHALL ofrecer dos ajustes independientes para mostrar u ocultar la paginación (puntos o contador): uno para escritorio y otro para móvil (749 px o menos). Ambos SHALL estar activados por defecto. La paginación oculta SHALL NOT ser enfocable, y el resto de los controles y la navegación SHALL seguir funcionando.

#### Scenario: Paginación oculta solo en escritorio
- **WHEN** "Mostrar paginación en escritorio" está desactivado y "Mostrar paginación en móvil" activado
- **THEN** en escritorio no se ven los puntos y en 749 px o menos sí

#### Scenario: Paginación oculta solo en móvil
- **WHEN** "Mostrar paginación en móvil" está desactivado y "Mostrar paginación en escritorio" activado
- **THEN** en 749 px o menos no se ven los puntos y en escritorio sí

#### Scenario: Navegación sin paginación
- **WHEN** la paginación está oculta y el autoplay activo
- **THEN** el botón de pausa sigue visible y el carrusel sigue avanzando y respondiendo al deslizamiento

### Requirement: Botón de pausa opcional por dispositivo

Con el autoplay activo, la sección SHALL ofrecer dos ajustes independientes para mostrar u ocultar el botón de pausa: uno para escritorio y otro para móvil (749 px o menos). Ambos SHALL estar activados por defecto y SHALL mostrarse en el editor solo cuando el autoplay está activado. El botón oculto SHALL NOT ser enfocable y el autoplay SHALL seguir funcionando.

#### Scenario: Pausa oculta solo en móvil
- **WHEN** "Mostrar botón de pausa en móvil" está desactivado y "Mostrar botón de pausa en escritorio" activado
- **THEN** en 749 px o menos no se ve el botón de pausa, en escritorio sí, y el carrusel sigue avanzando en ambos

#### Scenario: Pausa oculta solo en escritorio
- **WHEN** "Mostrar botón de pausa en escritorio" está desactivado
- **THEN** en escritorio no se ve el botón de pausa y el autoplay se sigue pausando al pasar el puntero o enfocar un control

### Requirement: Imágenes independientes por breakpoint

Cada bloque SHALL tener una imagen de escritorio y una imagen de móvil opcional. En anchos de 749 px o menos SHALL mostrarse la imagen móvil cuando está configurada; si no, la de escritorio. En anchos mayores SHALL mostrarse la de escritorio. Esto SHALL aplicar igual en modo "Fija" y "Slide".

#### Scenario: Imagen móvil configurada
- **WHEN** un bloque tiene imagen de escritorio y móvil y el visitante ve la página a 390 px
- **THEN** se muestra la imagen móvil y no la de escritorio

#### Scenario: Sin imagen móvil
- **WHEN** un bloque solo tiene imagen de escritorio y el visitante ve la página a 390 px
- **THEN** se muestra la imagen de escritorio

#### Scenario: Bloque sin imágenes
- **WHEN** un bloque no tiene imagen de escritorio ni móvil
- **THEN** en el editor se muestra un marcador de posición y en la tienda el bloque no ocupa espacio

### Requirement: Ancho centrado o fullscreen por imagen

Cada bloque SHALL ofrecer un ajuste de ancho para escritorio y otro para móvil (749 px o menos): "Centrado" limita la imagen al ancho máximo de página del tema con su margen lateral; "Fullscreen" extiende la imagen al ancho completo del viewport. El ancho móvil SHALL ofrecer además "Igual que escritorio", su valor por defecto. El contenido SHALL NOT provocar desplazamiento horizontal.

#### Scenario: Ancho centrado en escritorio
- **WHEN** un bloque está en "Centrado" y el viewport mide 1600 px
- **THEN** la imagen no supera el ancho máximo de página y queda centrada horizontalmente

#### Scenario: Ancho fullscreen
- **WHEN** un bloque está en "Fullscreen"
- **THEN** la imagen ocupa el ancho completo del viewport sin barra de desplazamiento horizontal

#### Scenario: Ancho distinto en móvil
- **WHEN** el ancho de escritorio es "Centrado" y el ancho móvil es "Fullscreen"
- **THEN** la imagen queda centrada con margen en escritorio y ocupa todo el ancho del viewport en 749 px o menos

#### Scenario: Ancho móvil igual que escritorio
- **WHEN** el ancho móvil es "Igual que escritorio" y el de escritorio es "Centrado"
- **THEN** la imagen también queda centrada con margen en 749 px o menos

### Requirement: Altura configurable por imagen

Cada bloque SHALL ofrecer una unidad de altura ("Según la imagen", "px", "vh", "vw") y un valor, ambos independientes para escritorio y para móvil. La unidad móvil SHALL ofrecer además "Igual que escritorio", su valor por defecto. Con "Según la imagen" la altura SHALL seguir la relación de aspecto de la imagen activa en ese breakpoint; con otra unidad, la imagen SHALL medir exactamente el valor elegido en esa unidad.

#### Scenario: Altura en px
- **WHEN** la unidad es "px", el valor de escritorio es 450 y el de móvil 300
- **THEN** la imagen mide 450 px de alto en escritorio y 300 px en 749 px o menos

#### Scenario: Altura en vh
- **WHEN** la unidad es "vh" y el valor de escritorio es 60
- **THEN** la imagen mide el 60 % del alto del viewport en escritorio

#### Scenario: Altura según la imagen
- **WHEN** la unidad es "Según la imagen"
- **THEN** la imagen se muestra con su relación de aspecto original, sin recorte

#### Scenario: Unidad distinta en móvil
- **WHEN** la unidad de escritorio es "px" con valor 520 y la unidad móvil es "vh" con valor 40
- **THEN** la imagen mide 520 px de alto en escritorio y el 40 % del alto del viewport en 749 px o menos

### Requirement: Encaje de la imagen

Cada bloque SHALL ofrecer un encaje "Cubrir" (cover) o "Contener" (contain) para escritorio y otro para móvil, más una posición de encuadre compartida. El encaje móvil SHALL ofrecer además "Igual que escritorio", su valor por defecto. Con "Cubrir" la imagen SHALL llenar todo su contenedor recortando lo sobrante según la posición; con "Contener" SHALL verse completa dentro del contenedor.

#### Scenario: Cubrir con altura fija
- **WHEN** el encaje es "Cubrir", la altura es 300 px y la imagen es más alta que ancha
- **THEN** la imagen llena el contenedor y se recorta respetando la posición elegida

#### Scenario: Contener con altura fija
- **WHEN** el encaje es "Contener" y la altura es 300 px
- **THEN** la imagen se ve completa dentro del contenedor, sin recorte

#### Scenario: Encaje distinto en móvil
- **WHEN** el encaje de escritorio es "Cubrir" y el encaje móvil es "Contener"
- **THEN** la imagen llena el contenedor en escritorio y se ve completa, con esquinas redondeadas, en 749 px o menos

### Requirement: Bordes siempre redondeados

La imagen de cada bloque SHALL mostrarse siempre con las esquinas redondeadas, en ambos modos, ambos anchos y ambos breakpoints. El radio SHALL ser configurable en la sección con un mínimo mayor que 0.

#### Scenario: Radio aplicado en fullscreen
- **WHEN** un bloque está en "Fullscreen" con encaje "Cubrir"
- **THEN** las cuatro esquinas visibles de la imagen están redondeadas con el radio configurado

#### Scenario: Radio mínimo
- **WHEN** el comerciante mueve el radio al mínimo permitido
- **THEN** las esquinas siguen siendo redondeadas (radio mayor que 0)

### Requirement: Enlace y accesibilidad de la imagen

Cada bloque SHALL permitir un enlace opcional; si existe, toda la imagen SHALL ser un enlace navegable por teclado. Cada imagen SHALL tener texto alternativo: el configurado en el bloque o, si está vacío, el alt de la imagen en Shopify.

#### Scenario: Imagen con enlace
- **WHEN** un bloque tiene un enlace a la colección de promos
- **THEN** al hacer clic o pulsar Enter sobre la imagen enfocada se navega a esa colección

#### Scenario: Imagen sin enlace
- **WHEN** un bloque no tiene enlace
- **THEN** la imagen no es enfocable ni clicable

### Requirement: Transición por fundido cruzado

En modo "Slide", al cambiar de diapositiva la imagen saliente SHALL desvanecerse (fade out) mientras la entrante aparece (fade in) en la misma posición, de forma simultánea. Durante la transición SHALL NOT verse el fondo de la sección entre ambas imágenes ni producirse un salto de altura de la sección.

#### Scenario: Cambio por autoplay
- **WHEN** el autoplay está activo y vence el intervalo
- **THEN** la diapositiva actual se desvanece mientras la siguiente aparece con un fundido, y al terminar solo la nueva es visible

#### Scenario: Cambio por punto de paginación
- **WHEN** el visitante está en la diapositiva 1 y pulsa el punto de la diapositiva 3
- **THEN** la diapositiva 1 se funde directamente con la 3, sin mostrar la 2

#### Scenario: Navegación en bucle
- **WHEN** el visitante está en la última diapositiva y pulsa "siguiente" o vence el autoplay
- **THEN** la última se funde con la primera

#### Scenario: Gesto de deslizamiento
- **WHEN** el visitante desliza horizontalmente sobre el carrusel en móvil hacia la izquierda más allá de un umbral mínimo
- **THEN** se muestra la siguiente diapositiva mediante fundido; un desplazamiento vertical de la página no cambia la diapositiva

#### Scenario: Diapositivas de distinta altura
- **WHEN** los bloques tienen alturas distintas
- **THEN** la sección mantiene una altura estable durante y entre transiciones, sin desplazar el contenido de la página

### Requirement: Duración del fundido configurable

La sección SHALL ofrecer en modo "Slide" un ajuste "Duración del fundido" en segundos, con un rango acotado y un valor por defecto suave. La transición entre diapositivas SHALL durar el valor elegido.

#### Scenario: Valor por defecto
- **WHEN** el comerciante no modifica el ajuste
- **THEN** el fundido dura 0,8 s

#### Scenario: Duración personalizada
- **WHEN** el comerciante fija la duración en 1,5 s
- **THEN** cada cambio de diapositiva tarda 1,5 s en completar el fundido

#### Scenario: Ajuste oculto en modo fija
- **WHEN** el modo es "Fija"
- **THEN** el ajuste "Duración del fundido" no se muestra en el editor

### Requirement: Movimiento reducido

Cuando el visitante tiene activada la preferencia de movimiento reducido, el cambio de diapositiva SHALL ser inmediato, sin animación de fundido, manteniendo la navegación disponible.

#### Scenario: Preferencia de movimiento reducido
- **WHEN** el sistema del visitante declara `prefers-reduced-motion: reduce` y pulsa "siguiente"
- **THEN** la siguiente diapositiva aparece al instante, sin fundido

### Requirement: Control del autoplay y accesibilidad del carrusel

Con autoplay activo SHALL mostrarse un botón para pausar y reanudar, salvo en el dispositivo donde el comerciante lo haya ocultado. El autoplay SHALL pausarse mientras el puntero está sobre el carrusel, mientras un control tiene el foco y cuando la pestaña no está visible. Solo la diapositiva visible SHALL ser alcanzable por teclado y lectores de pantalla, y cada control SHALL tener un nombre accesible.

#### Scenario: Pausar el autoplay
- **WHEN** el visitante pulsa el botón de pausa
- **THEN** el carrusel deja de avanzar hasta que pulse reproducir, y el botón refleja su estado

#### Scenario: Enlaces de diapositivas ocultas
- **WHEN** la diapositiva 1 está visible y la 2 tiene enlace
- **THEN** al recorrer con Tab no se enfoca el enlace de la diapositiva 2

#### Scenario: Selección del bloque en el editor
- **WHEN** el comerciante selecciona el bloque de la diapositiva 3 en el editor de temas
- **THEN** el carrusel muestra la diapositiva 3 y no avanza mientras el bloque esté seleccionado

#### Scenario: Sin JavaScript
- **WHEN** el módulo del carrusel aún no cargó o no está disponible
- **THEN** se muestra la primera diapositiva completa y su enlace funciona
