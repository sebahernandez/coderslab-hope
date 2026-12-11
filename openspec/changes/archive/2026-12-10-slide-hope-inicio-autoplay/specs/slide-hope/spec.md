# Spec Delta

## MODIFIED Requirements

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
