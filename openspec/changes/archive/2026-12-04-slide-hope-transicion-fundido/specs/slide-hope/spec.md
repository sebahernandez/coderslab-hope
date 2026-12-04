# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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

Con autoplay activo SHALL mostrarse un botón para pausar y reanudar. El autoplay SHALL pausarse mientras el puntero está sobre el carrusel, mientras un control tiene el foco y cuando la pestaña no está visible. Solo la diapositiva visible SHALL ser alcanzable por teclado y lectores de pantalla, y cada control SHALL tener un nombre accesible.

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
