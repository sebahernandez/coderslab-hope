# Design

## Context

Ver `proposal.md` (Why) para la medición. Estado actual en `assets/slide-hope-fade.js`:

- El módulo se carga con `<script type="module">` al final de la sección y depende de `@theme/component`, por lo que `connectedCallback` corre después del primer pintado (0,5 s después en escritorio rápido; más en móvil).
- `connectedCallback` → `#sync()` → `#schedule()` arma un `setTimeout` de `autoplay × 1000` ms. El tiempo que la primera diapositiva ya estuvo en pantalla no se descuenta.
- Tras cada cambio, `select()` vuelve a llamar `#schedule()`, así que el intervalo se mide de inicio de fundido a inicio de fundido. Cada diapositiva queda completamente visible `intervalo − fundido`. La primera no tiene fundido de entrada, por eso suma dos desfases: la carga del script y la duración del fundido.
- La imagen de la primera diapositiva es `eager`; las demás son `lazy`. En la medición la segunda ya estaba completa al primer cambio, pero al adelantarlo ese margen se reduce.

## Goals / Non-Goals

**Goals:**

- Que el primer cambio ocurra con el mismo tiempo de permanencia visible que los siguientes, sin depender de cuándo carga el script.
- No introducir un fundido hacia una imagen sin cargar al adelantar el primer cambio.
- Mantener un solo temporizador y la idempotencia ante reconexión y re-render de sección.

**Non-Goals:**

- Cambiar ajustes del editor, marcado, estilos o la forma de cargar el módulo.
- Cambiar el comportamiento al reanudar una pausa (sigue reiniciando el intervalo completo).
- Cambiar el ritmo en estado estable ni la navegación manual.

## Decisions

### 1. Descontar del primer intervalo el tiempo ya transcurrido

El primer `#schedule()` tras la carga inicial usa `espera = objetivo − transcurrido`, acotado a `[0, intervalo]`, con:

- `objetivo = intervalo − fundido` (permanencia visible en estado estable).
- `transcurrido = performance.now() − inicio`, donde `inicio` es el `startTime` de la entrada `first-contentful-paint` de `performance.getEntriesByType('paint')`. Si no existe la entrada (el módulo corrió antes del primer pintado o el navegador no expone Paint Timing), `transcurrido = 0`: se descuenta solo el fundido.

Alternativas descartadas:

- *Script inline que marca el tiempo junto al marcado*: más preciso por instancia, pero agrega JS bloqueante en el HTML para un dato que la API de rendimiento ya ofrece.
- *Precargar el módulo (`modulepreload`) para que arranque antes*: reduce el desfase pero no lo elimina, y sigue variando con la red.
- *Usar `objetivo = intervalo`*: corrige solo la carga del script; la primera diapositiva seguiría visible un fundido más que las demás.

### 2. El descuento se aplica una sola vez y solo en condiciones limpias

Se usa únicamente en la primera programación de la instancia, cuando: la diapositiva activa es la primera, no hay ninguna pausa activa, el documento no está oculto y no es el editor de temas (`Shopify.designMode`). Cualquier pausa, selección manual, re-render o reconexión antes del primer avance lo descarta y se vuelve al intervalo completo. Así una pestaña cargada en segundo plano no avanza de golpe al mostrarse.

Los manejadores de pausa automática (puntero, foco, visibilidad) solo reprograman cuando el estado cambia de verdad. Durante la verificación apareció un `pointerleave` sin `pointerenter` previo, causado por un salto de layout bajo el puntero, que reiniciaba el temporizador y anulaba el descuento.

### 3. Leer la duración del fundido del estilo calculado

`fundido` se obtiene del primer valor de `transition-duration` calculado en una diapositiva. Con `prefers-reduced-motion` la transición es `none`, el valor es 0 y `objetivo = intervalo`, que es coherente con un cambio instantáneo. Alternativa descartada: un atributo `data-*` con el ajuste, que no reflejaría movimiento reducido y duplicaría el dato que ya vive en `--sh-fade-duration`.

### 4. Esperar la imagen entrante solo en avances automáticos

Al vencer el temporizador, si la `<img>` de la diapositiva siguiente no está completa, se fuerza su carga (`loading = 'eager'`) y se espera `decode()` con un tope de 2 s; después se avanza igual. La espera se cancela con el `AbortController` existente y con cualquier acción que reprograme (pausa, selección manual, desconexión), para que una respuesta tardía no avance sobre una intención más reciente. La navegación manual sigue siendo inmediata.

Además, al conectar con autoplay activo se adelanta la carga de la segunda imagen (`loading = 'eager'`), sin tocar `fetchpriority`, para no competir con la imagen LCP.

Alternativa descartada: marcar la segunda imagen `eager` en Liquid; no cubre redes lentas y obliga a tocar el marcado.

## Risks / Trade-offs

- [Script muy tardío: la primera transición ocurre apenas se activa el carrusel] → Es el comportamiento pedido (no sumar otro intervalo); la espera de imagen evita el fundido vacío.
- [`first-contentful-paint` no siempre coincide con el pintado de la imagen del carrusel] → La diferencia cae dentro de la tolerancia de 0,3 s en la medición; si la imagen pinta después del FCP, la primera diapositiva se ve algo menos, nunca más.
- [Navegador sin Paint Timing] → Sin entrada solo se descuenta el fundido; el desfase por carga del script queda como hoy.
- [Tope de 2 s en imagen lenta] → Puede fundir hacia una imagen incompleta; es el mismo resultado que hoy, pero acotado.

## Migration Plan

Cambio de un solo asset JS, sin migración de datos. Despliegue por push a `develop` y, con confirmación, a `main`. Rollback: revertir el commit.
