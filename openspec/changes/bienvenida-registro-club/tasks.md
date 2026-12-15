# Tasks

## 1. Markup y settings de la sección

- [x] 1.1 En `sections/bienvenida-form.liquid`, reemplazar `{% form 'customer' %}` por un `<form novalidate>` dentro de `<bienvenida-form-component>` con `data-endpoint`, `data-field-visitor-type`, `data-field-birthday` y `data-error-message` escapados; verificar en el HTML servido que no queda ningún `contact[...]` ni `form_type=customer`.
- [x] 1.2 Agregar los campos nombre, apellido, correo, teléfono (`type="tel"`), tipo de visitante (fieldset con radios `local` / `tourist`), cumpleaños (`type="date"`) y honeypot `company` (el consentimiento pasó a canales opcionales, ver 4.3), cada uno con label, `required`, `autocomplete` adecuado, IDs con `section.id` y un `[data-error-for]` enlazado por `aria-describedby`; verificar con `shopify theme check` y revisando que cada control tenga nombre accesible.
- [x] 1.3 Agregar el panel de éxito (`ref="success"`, oculto, `tabindex="-1"`) y la región de estado (`ref="status"`, `role="alert"`) como únicos dueños de los anuncios; mantener los textos de éxito y error de los settings; verificar que ambos están en el HTML inicial y ocultos.
- [x] 1.4 Actualizar el schema: agregar `endpoint_url` (default la URL del club), `field_key_visitor_type`, `field_key_birthday`, etiquetas/placeholders de apellido, teléfono, tipo de visitante, cumpleaños; eliminar `customer_tags` y `name_required`; mantener el nombre del schema en ≤25 caracteres; verificar con `shopify theme check` sin errores nuevos.
- [x] 1.5 Mostrar en el editor (`request.design_mode`) un aviso cuando `endpoint_url` está vacío, junto al aviso de hash inválido existente; verificar en el editor con el setting vacío y lleno.
- [x] 1.6 Actualizar `templates/page.bienvenida.json` con los settings nuevos y sin `customer_tags` / `name_required`; verificar que el JSON es válido y que `theme check` no reporta settings desconocidos.
- [x] 1.7 Ajustar el `{% stylesheet %}` para el fieldset de radios, los mensajes por campo y el estado `[aria-invalid]`, reutilizando tokens del tema y propiedades lógicas; verificar en 375 px y 1280 px con Playwright.
- [x] 1.8 Actualizar el comentario de contrato de la sección (registro en el club, sin cliente de Shopify); verificar leyendo el encabezado del archivo.

## 2. Componente de envío

- [x] 2.1 Crear `assets/bienvenida-form.js` con `BienvenidaFormComponent extends Component` (refs `form`, `submit`, `status`, `success`, `formPanel` con JSDoc), registrado una sola vez, `max` del cumpleaños = hoy y listeners con `AbortController` limpiados en `disconnectedCallback`; cargarlo con `<script type="module">` desde la sección; verificar en el navegador que el elemento queda definido y sin errores de consola.
- [x] 2.2 Implementar la validación por campo (obligatorios, correo, teléfono `^[0-9+\s()-]+$`, cumpleaños no futuro) con foco al primer inválido y revalidación al corregir, siguiendo `modal-descuento.js`; verificar con Playwright cada escenario de "Campos obligatorios del formulario" sin que se dispare ninguna petición.
- [x] 2.3 Implementar `handleSubmit`: honeypot, validación de URL `https:`, bloqueo de doble envío, `fetch` POST JSON con timeout de 10 s, payload según el spec y lectura de mensajes 4xx (400/409/422) con fallback al error genérico; verificar con Playwright interceptando la ruta (`page.route`) que el cuerpo coincide exactamente con el escenario "Payload con claves por defecto" y que se hace un solo POST.
- [x] 2.4 Implementar los estados: botón deshabilitado con texto de envío, éxito que oculta el formulario y enfoca el mensaje, error que conserva los datos; verificar con respuestas simuladas 201, 422 con `{"error":...}`, 500, cuerpo no JSON y `abort` de red.

## 3. Verificación integrada

- [x] 3.1 Probar en `shopify theme dev` (`/pages/contact?view=bienvenida&t=<token>`) que la puerta de acceso por hash sigue funcionando con el nuevo formulario y que el editor no aplica la redirección. Resultado 2026-12-15 (hash temporal de `hope-local-2026`, revertido después): sin `?t=` y con token incorrecto redirige a `/`; con el token correcto muestra el formulario y guarda solo el hash (64 caracteres) en `sessionStorage`; sin `?t=` en la misma sesión sigue accesible. El HTML servido sin `?t=` no contiene el token; con `?t=` lo repiten los scripts de analítica de Shopify (la URL propia del visitante), no el tema. El editor no se abrió en el navegador: la exclusión queda verificada por código (`request.design_mode` y `Shopify.designMode`).
- [x] 3.2 Revisar teclado (orden de tabulación, radios con flechas, Enter envía), lectores de pantalla (un solo anuncio por estado) y `prefers-reduced-motion`. Resultado 2026-12-15 con Playwright: tabulación nombre → apellido → local/turista → cumpleaños → teléfono → correo → WhatsApp → correo → botón; flechas cambian Local/Turista; Enter en el correo envía una vez y el foco va al éxito; un solo `role=status` (éxito) y un solo `role=alert` (error); con movimiento reducido solo queda un cambio de color de 0,125 s en el botón. No se probó con un lector de pantalla real.
- [x] 3.3 Confirmar con el proveedor del club que el formulario está activo y que el endpoint responde al preflight CORS con `Access-Control-Allow-Origin` para el dominio de la tienda; registrar la respuesta en este archivo. Bloquea el paso a `main`. Resultado 2026-12-15: preflight 204 con `Access-Control-Allow-Origin: https://hopesweet.myshopify.com`; `http://127.0.0.1:9292` sigue en 403, así que las pruebas locales usan respuestas simuladas. Revisado después: también están autorizados `https://hopeheladeria.com` y `https://www.hopeheladeria.com` (preflight 204).
- [x] 3.4 Envío real de prueba al endpoint: solo con autorización explícita del usuario y el correo que él indique; verificar la respuesta 2xx y el registro en el panel del club. Resultado 2026-12-15 (curl con `Origin: https://hopesweet.myshopify.com`, correo `sebaprogramer@gmail.com`): `202 {"message":"Recibimos tus datos.","couponCode":null}`. Repetir desde el navegador tras implementar.

## 4. Rediseño según el diseño del usuario

- [x] 4.1 Maquetar banner (imagen de escritorio y móvil), panel con título, texto e imagen, y tarjeta del formulario a ancho de página con `section--page-width`, dos columnas desde 750 px y apilado en móvil; verificado con Playwright en el tema `HOPE-development` a 1280 px y 390 px.
- [x] 4.2 Hacer editables imágenes (con `placeholder_svg_tag` cuando están vacías), textos y colores, y actualizar `templates/page.bienvenida.json`; verificado con `shopify theme check` (0 ofensas en los archivos de bienvenida) y con los ids de la plantilla y el schema coincidentes.
- [x] 4.3 Reemplazar la casilla de consentimiento por los canales opcionales WhatsApp y correo en un `<fieldset>` con `<legend>`, y enviar `consent = true` si se marca alguno; verificado con Playwright: cuerpo exacto con WhatsApp marcado y sin errores de campo con ningún canal.
- [x] 4.4 Reordenar los campos (nombre, apellido, local/turista, cumpleaños, teléfono, correo) y revisar estados con respuestas simuladas (vacío, datos inválidos, 422, red caída, doble clic, éxito); verificado con Playwright.
- [x] 4.5 Cuando el backend acepte `consent: false`, hacer un envío real autorizado sin canales y verificar respuesta 2xx. Antes respondía `400 "Confirma que quieres recibir promociones."`. Resultado 2026-12-15 22:20 UTC (correo `sebaprogramer+test@gmail.com`, Turista, `consent:false`, origen `https://hopeheladeria.com`): `202 {"message":"Recibimos tus datos.","couponCode":null}`. Un correo ya registrado responde `409 already_registered`.

## Workflow follow-up

- Archivar primero `bienvenida-acceso-hash` (su tarea 3.10 queda obsoleta por este cambio) para que exista la
  capability `bienvenida-qr` antes de archivar este cambio.
- Commit y push a `develop`; el paso a `main` solo con autorización del usuario.
