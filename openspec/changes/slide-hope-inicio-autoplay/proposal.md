# Proposal

## Why

En el carrusel "Slide Hope" del home, la primera diapositiva permanece en pantalla más tiempo que las demás: el primer cambio tarda en llegar y a partir de ahí el ritmo se acelera. Medido en la tienda en vivo (escritorio, red rápida, autoplay 3 s, fundido 0,6 s): la primera imagen se pinta a los 0,78 s, el componente recién queda activo a los 1,26 s y el primer cambio ocurre a los 4,26 s; los siguientes ocurren cada 3,0 s exactos. La primera diapositiva queda 3,5 s completamente visible frente a 2,4 s de las demás, y la diferencia crece en móvil o con red lenta porque depende de cuánto tarde en cargar el script.

## What Changes

- El avance automático cuenta el tiempo de la primera diapositiva desde que se muestra en pantalla, no desde que termina de cargar el script del carrusel.
- La primera diapositiva permanece completamente visible el mismo tiempo que las demás (intervalo configurado menos la duración del fundido), de modo que el ritmo es uniforme desde el primer cambio.
- Si el script llega tarde y ese tiempo ya se cumplió, el carrusel avanza de inmediato en lugar de esperar otro intervalo completo.
- Un avance automático no se funde hacia una imagen que todavía no está disponible: espera a que cargue, con un límite de espera.
- Sin cambios en ajustes del editor, marcado, estilos ni en el ritmo posterior al primer cambio.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `slide-hope`: el requisito "Autoplay opcional del carrusel" pasa a definir el ritmo de la primera diapositiva y el comportamiento cuando el script o la imagen siguiente llegan tarde.

## Impact

- `assets/slide-hope-fade.js`: programación del primer avance y espera de la imagen entrante.
- `sections/slide-hope.liquid`: sin cambios funcionales previstos (solo el comentario de contrato si hiciera falta).
- Sin dependencias nuevas, sin cambios de schema ni de datos guardados del comerciante.
- Afecta a toda instancia de la sección en modo "Slide" con autoplay y más de una imagen (hoy, el home).
