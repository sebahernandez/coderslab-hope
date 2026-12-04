# Design

## Context

- El número de WhatsApp de Hope solo existe hoy como setting `social_whatsapp_link` de `sections/header.liquid` (`https://api.whatsapp.com/send/?phone=584247941115…`), usado por el menú móvil (`snippets/header-drawer.liquid`). No hay ningún elemento flotante global en el tema.
- `layout/theme.liquid` renderiza `{% sections 'header-group' %}` y `{% sections 'footer-group' %}` en todas las páginas; el grupo del footer es el punto natural para una sección global editable.
- Las secciones overlay propias siguen un patrón conocido: `sections/modal-descuento.liquid` lleva markup + `{% stylesheet %}` + schema con labels literales en español (incluidas las etiquetas accesibles como settings) y carga un módulo `assets/modal-descuento.js` con `<script type="module">`, que extiende componentes de `@theme/*` y envuelve `localStorage` en try/catch.
- Capas disponibles en `snippets/theme-styles-variables.liquid`: `--layer-sticky: 8`, `--layer-window-overlay: 10`, `--layer-header-menu: 12`, `--layer-overlay: 16`, `--layer-menu-drawer: 18`, `--layer-temporary: 20`. Drawers y modales usan `<dialog>` modal (top layer), que siempre queda por encima.
- Los armadores (`assets/toppings-customizer.css`, `hope-customizer-v2.css`, `milkshake-customizer.css`) no tienen barras fijas abajo: su botón de compra es inline, por lo que el único riesgo es que el botón flotante lo tape al quedar alineado en la esquina.

## Goals / Non-Goals

**Goals:**
- Un único componente global, configurable desde el editor, con acabado de widget premium (tarjeta tipo chat, burbuja, micro-animaciones) y sin dependencias nuevas.
- Mejora progresiva: el HTML sin JS ya es un enlace funcional a WhatsApp.

**Non-Goals:**
- Varios agentes/números, horarios de atención automáticos, analítica propia o integración con la API de WhatsApp Business.
- Sincronizar automáticamente con `social_whatsapp_link` del header: el número vive en su propia sección (ver Decisiones).

## Decisions

### 1. Sección propia en `footer-group`, no snippet en el layout
`sections/whatsapp-flotante.liquid` (tag `section`, sin presets para que no se pueda añadir a templates sueltos; `enabled_on`/`disabled_on` no hacen falta) añadida a `sections/footer-group.json` y a su `order`.
- **Por qué:** aparece en todas las páginas, el comerciante la activa/configura en el editor y no hay que tocar `layout/theme.liquid`.
- **Alternativa descartada:** `{% render %}` desde el layout con settings globales en `config/settings_schema.json` — más intrusivo y mezcla un widget con la configuración global del tema.

### 2. Número propio con valor por defecto, no leído del header
Setting `phone` (text, default `584247941115`). En Liquid se normaliza a solo dígitos (`remove: '+'`, `' '`, `'-'`, `'('`, `')'`) y se construye `https://wa.me/{{ phone }}?text={{ message | url_encode }}` (sin `?text=` si el mensaje está vacío).
- **Por qué:** el setting del header guarda una URL completa de `api.whatsapp.com`; parsearla es frágil y acopla dos secciones. `wa.me` es el formato corto oficial que abre la app en móvil y WhatsApp Web en escritorio.

### 3. Markup: `<a>` como base, enriquecido por un custom element
```
<whatsapp-flotante class="wa-float wa-float--right" data-greeting-delay="4">
  <div class="wa-float__card" id="WaFloatCard-{{ section.id }}" role="dialog" aria-labelledby=… hidden>
    cabecera (avatar + nombre + estado "En línea" con punto verde) · botón cerrar
    burbuja de mensaje de bienvenida estilo chat (con hora local)
    <a class="wa-float__cta" href="{wa.me}" target="_blank" rel="noopener">Iniciar chat</a>
  </div>
  <div class="wa-float__greeting" hidden> texto + botón cerrar </div>
  <a class="wa-float__trigger" href="{wa.me}" target="_blank" rel="noopener" aria-label=…>
    {% render 'icon', icon: 'whatsapp' %} + etiqueta opcional ("¿Pedimos?") en escritorio
  </a>
</whatsapp-flotante>
```
- Sin JS: el trigger es un enlace directo (requisito "Funcionamiento sin JavaScript").
- Con JS: el módulo convierte el trigger en control de disclosure (`role="button"`, `aria-expanded`, `aria-controls`) y hace `preventDefault` para abrir la tarjeta. Si el comerciante elige el modo "enlace directo" (setting `open_mode`), el JS no intercepta.
- **Alternativa descartada:** `<dialog>` modal — atrapa el foco y oscurece la página; un widget de chat debe ser no modal. `popover="auto"` sería ideal (light-dismiss nativo), pero se descarta para mantener el control de `aria-expanded` y la burbuja en un solo componente con el mismo comportamiento en todos los navegadores.

### 4. Módulo `assets/whatsapp-flotante.js`
Custom element que extiende `Component` de `@theme/component` (refs `trigger`, `card`, `close`, `greeting`, `greetingClose`), cargado con `<script type="module">` desde la propia sección (como `modal-descuento`).
- Abrir/cerrar: toggle en el trigger, botón cerrar, `Escape` (devuelve el foco al trigger) y clic fuera vía listener en `document` registrado con `AbortController` y liberado en `disconnectedCallback`.
- Burbuja: `setTimeout` con el retraso configurado; se oculta al abrir la tarjeta o al cerrarla. El descarte se guarda en `sessionStorage` (`hope:wa-float:greeting`) con try/catch; si falla, simplemente se vuelve a mostrar.
- Idempotente ante re-render del editor (`shopify:section:load`): timers y listeners se limpian en `disconnectedCallback`.

### 5. Dirección visual
Look de widget premium sobrio, alineado con la marca pero reconocible como WhatsApp:
- **Trigger:** círculo 60 px (56 px en móvil) en verde WhatsApp `#25D366` con degradado sutil a `#1EBE5A`, icono blanco 30 px, sombra en capas (`0 10px 24px rgb(0 0 0 / .18), 0 2px 6px rgb(0 0 0 / .12)`), anillo de pulso suave (`::after` con `scale` + `opacity`, cada ~4 s) y elevación en hover (`translateY(-2px)`). En escritorio, etiqueta en píldora blanca a la izquierda del círculo con el texto configurado.
- **Tarjeta:** 360 px (en móvil `min(92vw, 360px)`), radio 20 px, cabecera verde oscuro `#075E54` → `#128C7E` con avatar circular (imagen del comerciante; si no hay, logo/inicial "H"), nombre, estado con punto verde; cuerpo con fondo crema tipo chat y burbuja de bienvenida blanca con "cola"; CTA en píldora verde con icono. Entrada con `opacity` + `translateY(12px) scale(.96)` → reposo, origen en la esquina del botón.
- **Burbuja de saludo:** píldora blanca con sombra, texto corto y botón ×; entrada con `opacity` + `translateY`.
- Colores de WhatsApp como custom properties namespaced (`--wa-float-green`, `--wa-float-header`…) en el `{% stylesheet %}`; tipografía heredada del tema. Solo se animan `transform` y `opacity`; con `prefers-reduced-motion: reduce` se eliminan pulso y transiciones.
- Posición con propiedades lógicas: `position: fixed; inset-block-end: calc(var(--wa-float-offset) + env(safe-area-inset-bottom)); inset-inline-end` o `inset-inline-start` según el lado. Clases `wa-float--hide-desktop` / `wa-float--hide-mobile` con media query `750px` (breakpoint del tema).
- `z-index: var(--layer-window-overlay)`: por encima del contenido y elementos sticky, por debajo del menú del header y de drawers/modales.

### 6. Settings de la sección
`enabled` (checkbox, true) · `phone` (text) · `message` (text, "¡Hola Hope! Quiero hacer un pedido 🍦") · `open_mode` (select: `card` | `direct`, default `card`) · `label` (text, "¿Necesitas ayuda?") · `show_label_desktop` (checkbox) · `agent_name` (text, "Hope") · `agent_status` (text, "Normalmente responde en minutos") · `avatar` (image_picker) · `welcome_message` (textarea, "¡Hola! 👋 ¿Qué helado se te antoja hoy? Escríbenos y te ayudamos con tu pedido.") · `cta_label` (text, "Iniciar chat") · `greeting_enabled` (checkbox, true) · `greeting_text` (text) · `greeting_delay` (range 2–15 s, paso 1) · `position` (select `right` | `left`) · `show_desktop` / `show_mobile` (checkbox) · `offset_desktop` / `offset_mobile` (range 12–120 px, paso 4) · etiquetas accesibles (`trigger_aria_label`, `close_aria_label`). Campos de la tarjeta con `visible_if` sobre `open_mode == 'card'`, de la burbuja sobre `greeting_enabled`.
- Ranges con al menos 3 pasos: la sync de GitHub descarta en silencio schemas inválidos.

## Risks / Trade-offs

- [El botón tapa el CTA de un armador en móvil] → verificado con Playwright a 390 px: los armadores (`.hopecfg`) ocupan el primer viewport y su barra "total + agregar" (`.hopecfg__footer`, ~75–108 px) queda pegada abajo. En móvil, `body:has(.hopecfg__footer)` suma `--wa-float-lift: 116px` a la separación inferior para dejar el botón por encima de la barra.
- [El menú móvil queda por debajo del botón] → el drawer vive dentro del stacking context del header (`--layer-sticky`), por debajo de `--layer-window-overlay`; mientras `.menu-drawer-container[open]` el botón se oculta (`visibility: hidden`). Drawer del carrito, buscador y modal de descuento son `<dialog>` modales (top layer) y ya lo cubren.
- [Dos mensajes compitiendo en escritorio] → la etiqueta en píldora se desvanece mientras la burbuja de saludo o la tarjeta están visibles.
- [El número queda duplicado respecto a `social_whatsapp_link` del header] → aceptado; se documenta en el `info` del setting que debe coincidir con el del header.
- [Escritura de emojis en `url_encode`] → `url_encode` codifica UTF-8 correctamente; se verifica que WhatsApp reciba el emoji.
- [Persistencia de la burbuja bloqueada (modo privado)] → try/catch; el peor caso es que la burbuja reaparezca.

## Migration Plan

1. Desarrollar en `develop` y verificar con `shopify theme dev` + Playwright.
2. Merge a `main` (despliegue en vivo vía sync de GitHub) solo con confirmación del usuario.
3. Rollback: desactivar `enabled` en el editor o quitar la sección de `footer-group.json`.
