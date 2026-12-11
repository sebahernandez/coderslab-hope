# Tasks

## 1. Primer intervalo del autoplay

- [x] 1.1 En `assets/slide-hope-fade.js`, calcular la permanencia objetivo (`intervalo − fundido`) leyendo el primer valor de `transition-duration` calculado en una diapositiva; verificar con un log temporal que da 2400 ms con autoplay 3 s / fundido 0,6 s y 3000 ms con `prefers-reduced-motion: reduce`.
- [x] 1.2 Aplicar en la primera programación de la instancia la espera `objetivo − transcurrido` (referencia: entrada `first-contentful-paint`, acotada a `[0, intervalo]`, descontando solo el fundido si la entrada no existe); verificar en Playwright sobre `shopify theme dev` que la primera diapositiva queda completamente visible 2,4 s ± 0,3 s y que los cambios siguientes siguen cada 3,0 s.
- [x] 1.3 Descartar el descuento si antes del primer avance hay pausa (manual, puntero, foco, pestaña oculta), selección manual, re-render de sección, reconexión o editor de temas; verificar cargando la página en una pestaña oculta que al mostrarla no avanza de golpe, y que tras un hover inicial se aplica el intervalo completo.
- [x] 1.4 Verificar el caso de script tardío retrasando la respuesta de `slide-hope-fade.js` 5 s con `page.route` en Playwright: el carrusel avanza al activarse y luego mantiene 3,0 s entre cambios, con un único temporizador activo.

## 2. Imagen entrante disponible

- [x] 2.1 Al conectar con autoplay activo, adelantar la carga de la imagen de la segunda diapositiva (`loading = 'eager'`) sin cambiar `fetchpriority`; verificar en la pestaña de red que la imagen de la primera diapositiva conserva prioridad alta y que la segunda se solicita sin esperar al primer cambio.
- [x] 2.2 En los avances automáticos, esperar `decode()` de la imagen entrante con un tope de 2 s y cancelar la espera ante pausa, selección manual o desconexión; verificar retrasando la imagen 1 s con `page.route` que el fundido empieza cuando la imagen está completa, y con un retraso de 5 s que avanza al cumplirse el tope.
- [x] 2.3 Verificar que flechas, puntos, teclado y swipe siguen cambiando de inmediato aunque la imagen destino no haya cargado, y que una espera pendiente no provoca un avance extra después de una selección manual.
- [x] 2.4 Actualizar el JSDoc del componente para describir el primer intervalo y la espera de imagen; verificar que el comentario de contrato de `sections/slide-hope.liquid` sigue siendo correcto.

## 3. Verificación integrada

- [x] 3.1 Ejecutar Theme Check sobre `assets/slide-hope-fade.js` y `sections/slide-hope.liquid` y resolver hallazgos válidos.
- [x] 3.2 Repetir la medición del home en escritorio y a 390 px con CPU ×4 y red "Fast 3G": registrar tiempo de primer pintado, activación del componente y los tres primeros cambios, y confirmar el escenario "Primer cambio con el mismo ritmo" de la spec.
- [ ] 3.3 Verificar en el editor de temas que seleccionar un bloque muestra su diapositiva sin avanzar y que re-renderizar la sección no duplica temporizadores.
- [x] 3.4 Actualizar la memoria `hope-slide-hope` con la regla del primer intervalo.

## Workflow follow-up

- Commit y push a `develop`; pasar a `main` solo con confirmación explícita del usuario (publica en vivo).
- Archivar el cambio tras la verificación y sincronizar la spec `slide-hope`.
