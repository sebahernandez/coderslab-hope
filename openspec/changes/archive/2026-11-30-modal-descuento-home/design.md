# Design

## Context

El tema Horizon ya trae `DialogComponent` (`assets/dialog.js`, mapeado como `@theme/dialog`). Ese componente envuelve un `<dialog>` nativo con `showModal()`, cierre con Escape, clic fuera y animación de salida. Las secciones custom de Hope (por ejemplo `video-hope-modal`) viven en `sections/` con su CSS en la propia sección. El home es `templates/index.json`. Ver proposal.md (Why) y specs/modal-descuento/spec.md para los requisitos.

## Goals / Non-Goals

**Goals:**
- Reutilizar `DialogComponent` para la accesibilidad y el cierre, sin escribir un modal desde cero.
- Dejar el endpoint como un simple ajuste de URL, para cambiarlo del temporal al definitivo sin tocar código.

**Non-Goals:**
- Generar o validar cupones, y crear clientes en Shopify. Eso lo hace el backoffice.
- Proteger contra bots más allá de un honeypot. Rate limiting y captcha quedan del lado del endpoint.
- Traducciones a otros idiomas: los textos son ajustes en español.

## Decisions

1. **Sección en `templates/index.json`, no en `footer-group`.** Así queda acotada al home por composición y el comerciante la configura desde la página de inicio. Otra opción era ponerla en `footer-group` con la guarda `request.page_type == 'index'`, pero eso la expone como editable en todas las páginas y confunde.

2. **Custom element `modal-descuento` que extiende `DialogComponent`.** Hereda `showDialog`/`closeDialog`, Escape, clic fuera y la animación. La subclase agrega la apertura con retraso, la frecuencia de aparición, la validación y el `fetch`. Se escucha `DialogCloseEvent` para guardar el cierre. Se descartó un `<dialog>` a mano porque duplicaría lógica que ya existe.

3. **Carga del JS:** `<script type="module" src="{{ 'modal-descuento.js' | asset_url }}">` dentro de la sección, que importa `@theme/dialog` (ya está en el import map). No hace falta sumar una entrada nueva al import map, porque nadie importa este módulo por especificador. Solo se ejecuta donde se renderiza la sección, o sea en el home.

4. **Frecuencia en `localStorage`** con la clave `hope:modal-descuento`, que guarda `{ state: 'dismissed' | 'submitted', at: <timestamp> }`. Todas las lecturas y escrituras van envueltas en try/catch. Si el storage falla, el modal se muestra igual y no se rompe nada. Se eligió sobre una cookie porque el servidor no necesita leerla.

5. **Envío:** `fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })` con `AbortController` y un timeout de 10 s. Un flag `isSubmitting` evita el doble envío. El payload usa claves en inglés y snake_case: `first_name`, `last_name`, `visitor_type` (`local`|`tourist`), `birthday`, `phone`, `email`, `accepts_email_marketing`, `accepts_sms_marketing`, `source: "home-modal"`, `shop` (`Shopify.shop`) y `submitted_at` (ISO). JSON y no `FormData`, porque los backoffices lo consumen más fácil. El costo es que obliga a un preflight CORS (ver Risks).

6. **Validación:** atributos nativos (`required`, `type="email"`, `type="tel"`, `type="date"` con `max` = hoy) más `checkValidity()`. Los mensajes se muestran por campo en un elemento enlazado con `aria-describedby`, con `novalidate` en el form para controlar los mensajes. "¿Local o turista?" es un grupo de radios dentro de un `fieldset`/`legend`.

7. **Layout:** grid de 2 columnas `1fr 1fr` en escritorio. Por debajo de 750 px (el breakpoint del tema) pasa a una columna con la imagen arriba (`aspect-ratio` fijo, `object-fit: cover`). El centrado lo da el `<dialog>` modal (`margin: auto`), con `max-height: 90dvh` y scroll interno en la columna del formulario. Se usan tokens del tema (`--color-*`, radios, spacing) y propiedades lógicas.

8. **Placeholder:** `{{ 'lifestyle-1' | placeholder_svg_tag: 'modal-descuento__placeholder' }}` cuando `section.settings.image` está vacío. La imagen real usa `image_url` + `image_tag` con `widths`/`sizes` acordes a media pantalla o ancho completo en móvil, y `loading: lazy` porque no es crítica para el primer pintado.

9. **Editor de temas:** con `Shopify.designMode` el modal no se abre solo. Se abre en `shopify:section:select` y se cierra en `shopify:section:deselect`, ignorando la frecuencia. Si la URL está vacía, se muestra un aviso dentro del modal solo en el editor. Fuera del editor, una URL vacía hace que la sección no renderice el componente.

10. **Endpoint demo mientras no exista el backoffice:** la URL por defecto del ajuste es `https://jsonplaceholder.typicode.com/posts`. Responde el preflight CORS para cualquier origen y devuelve 201 sin guardar nada. El mensaje de éxito por defecto es "Aún no disponible, te avisaremos.". Cuando llegue el endpoint real, se cambian la URL y el mensaje desde el editor, sin tocar código.

11. **Honeypot:** un campo oculto `company`. Si viene con valor, se simula un envío exitoso sin hacer el POST.

## Risks / Trade-offs

- [El endpoint temporal no responde al preflight CORS] → El backoffice tiene que responder `OPTIONS` con `Access-Control-Allow-Origin` para el dominio de la tienda (y `127.0.0.1:9292` en dev). Hay que documentarlo junto a la URL. Para probar sirve un servicio como webhook.site con CORS habilitado.
- [Se envían datos personales a un tercero] → El ajuste exige `https://`. No se loguean datos en la consola.
- [Abuso o spam del endpoint] → El honeypot del cliente es mínimo. La protección real queda del lado del backoffice.
- [Un modal invasivo afecta la UX y el LCP] → Se abre con retraso, después de cargar la página. La imagen es lazy y la frecuencia limita las repeticiones.
- [`localStorage` bloqueado] → El modal vuelve a aparecer en cada visita. Se acepta como degradación.

## Migration Plan

1. Implementar en `develop` y probar con `shopify theme dev` y un endpoint de prueba.
2. Agregar la sección al home y configurar la URL temporal.
3. Pasar a `main` solo cuando el usuario lo confirme, porque publica en vivo.
4. Rollback: desactivar o quitar la sección desde el editor, o vaciar la URL para que deje de abrirse.

## Open Questions

- URL definitiva del endpoint y formato de respuesta del backoffice. No afecta al tema mientras responda 2xx en caso de éxito.
