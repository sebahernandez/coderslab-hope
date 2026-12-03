# Design

## Context

- El boletín es la sección `section_UQAVzq` (tipo genérico `section`) de `sections/footer-group.json`, con tres bloques: `text_VUWGan` (encabezado vacío), `text_68EWEi` (subtítulo) y `email_signup_GfLLyk` (bloque `email-signup`, que renderiza su propio título "Boletín de Hope").
- Como el título vive dentro del bloque y el subtítulo es un bloque hermano anterior, el orden visual queda invertido. Además, el bloque tiene ancho personalizado al 50 % y el título no hereda la alineación central de la sección.
- `blocks/email-signup.liquid` imprime `style="{{ block.settings.title_font_size }}"`, lo que genera CSS inválido (`style="24"`).
- La sección usa `scheme-2`: fondo `#ffb9d138`, texto vino `#630022`, botón primario negro y fondo de input transparente. `scheme-2` también se usa en `templates/cart.json`, así que modificarlo afectaría al carrito.
- `templates/password.json` también usa el bloque `email-signup`.

## Goals / Non-Goals

**Goals:**
- Resolver la jerarquía y la alineación dentro del propio bloque, para que el boletín sea autocontenido.
- Que el estilo (vino, contraste del input) salga de un esquema de color configurable, no de colores fijos en el CSS.

**Non-Goals:**
- Cambiar el proveedor o el destino de las suscripciones (sigue siendo `form 'customer'`).
- Agregar JavaScript, popups o envío AJAX.
- Rediseñar el resto del footer (`footer-estructura`).

## Decisions

1. **Extender `blocks/email-signup.liquid` en lugar de crear una sección `newsletter-hope`.** El bloque ya es dueño del formulario, sus estados y su accesibilidad, y la guía del tema pide extender el contrato existente. Alternativa descartada: una sección custom nueva, que duplicaría la lógica del formulario y dejaría dos implementaciones para mantener.

2. **Dos ajustes nuevos en el bloque:** `text` (tipo `richtext` o `inline_richtext`, el texto de apoyo, vacío por defecto) y `content_alignment` (`left` | `center`, por defecto `left`). El valor por defecto `left` deja igual a la página de contraseña y a cualquier instancia guardada. En el footer se fija `center`. Alternativa descartada: centrar siempre, porque cambiaría instancias existentes sin que el comerciante lo haya pedido.

3. **Envoltorio de encabezado dentro del bloque:** título y texto de apoyo se agrupan en un contenedor (`email-signup__header`) antes del formulario. La alineación se aplica con `text-align` y `justify-items`/`margin-inline: auto` usando propiedades lógicas, para que funcione en RTL.

4. **Corregir el tamaño del título** con `style="font-size: {{ block.settings.title_font_size }}px"` inline. Se usa inline porque los presets tipográficos (`.h2.h2`) tienen más especificidad que una clase del bloque, así que una custom property en CSS no ganaría. Así se conserva el ID y el significado del ajuste.

5. **Nuevo esquema de color `scheme-boletin`** en `config/settings_data.json`. Copia los valores de `scheme-2` y cambia `input_background` a blanco (`#ffffff`), `input_border` a un vino translúcido, `primary_button_background` a `#630022` con texto blanco y hover más oscuro. Se asigna a `section_UQAVzq`. Alternativa descartada: editar `scheme-2`, porque lo comparte el carrito. Otra alternativa descartada: colores fijos en el CSS, porque el comerciante no podría ajustarlos.

6. **Botón:** se reconfigura el bloque del footer con los ajustes existentes: `display_type: text`, `style_class: button`, `integrated_button: true`, `label: "Suscribirme"`. En móvil (<750 px) el botón integrado relleno pasa a un botón circular de 44 px con flecha. El texto queda oculto solo visualmente (`clip-path`) y sigue siendo el nombre accesible, así el placeholder completo entra en 390 px. El campo mide `44px + 2 × offset + 2 × borde` de alto, para que el botón quede centrado.

7. **Limpieza de la composición del footer:** se eliminan `text_VUWGan` y `text_68EWEi` de `block_order` y de `blocks`. El copy del subtítulo pasa al ajuste `text` del bloque. El bloque usa ancho `custom` de unos 560 px o un máximo legible vía `max-inline-size` dentro del contenido centrado.

8. **Mensajes de estado:** heredan la alineación del bloque y usan `color: var(--color-foreground)` con el ícono del tema. Se mantienen `aria-describedby`/`aria-invalid` y el `tabindex="-1"` existentes.

## Risks / Trade-offs

- [El editor de Shopify sobrescribe `footer-group.json` y `settings_data.json` con commits "Update from Shopify"] → `git fetch` + rebase antes de pushear y revisar el diff de esos dos archivos.
- [La sync de GitHub descarta en silencio schemas inválidos] → validar el JSON del schema y correr `shopify theme check` antes del push.
- [El esquema nuevo no existe en el tema live hasta el deploy] → el ID se crea en el mismo commit que lo referencia.
- [Texto del botón demasiado largo en móvil] → cambio a flecha con nombre accesible, verificado a 390 px.

## Migration Plan

- Deploy normal: commit en `develop` y push. A `main` (live) solo cuando el usuario lo pida.
- Rollback: revertir el commit. Los ajustes nuevos son opcionales y los antiguos conservan sus IDs, así que no hay datos que migrar.
