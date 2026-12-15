# Design

## Context

`sections/bienvenida-form.liquid` renderiza hoy un `{% form 'customer' %}` (nombre + correo + `contact[tags]`), que
recarga la página al enviar. La puerta de acceso por hash (`?t=` + `sessionStorage`) y el `noindex` vienen del
cambio `bienvenida-acceso-hash`, que sigue abierto (falta la tarea 3.10, el envío real del form de Shopify, que
este cambio vuelve obsoleta).

El tema ya tiene un caso igual: `sections/modal-descuento.liquid` + `assets/modal-descuento.js` captan nombre,
apellido, tipo de visitante (`Local` / `Turista`), cumpleaños, teléfono y correo, validan en el navegador y hacen
un `POST` JSON con `AbortController`, timeout de 10 s, honeypot y lectura segura de errores 4xx. Ese modal extiende
`DialogComponent`; la bienvenida no es un diálogo.

El diseño visual lo entregó el usuario: banner, panel rosa con imagen y tarjeta con el formulario.

## Goals / Non-Goals

**Goals:**

- Mismo comportamiento de validación, envío y errores que `modal-descuento`, para que el visitante tenga la misma
  experiencia en ambos formularios.
- Que un cambio de formulario en el club (URL o claves `campo_*`) se resuelva desde el editor de temas.

**Non-Goals:**

- Extraer un módulo compartido entre `modal-descuento.js` y la bienvenida. Se evalúa cuando haya un tercer
  formulario.
- Proxy propio (App Proxy o función) para el endpoint del club.
- Tocar la puerta de acceso por hash o el `noindex`.

## Decisions

### Custom element propio que extiende `Component`

Nuevo `assets/bienvenida-form.js` con `<bienvenida-form-component>` que extiende `Component` de
`@theme/component`. Refs: `form`, `submit`, `status`, `success`, `formPanel`. Eventos con
`on:submit="/handleSubmit"`. Se carga con `<script type="module">` desde la sección, igual que el modal.

- *Alternativa*: extender `ModalDescuento`. Descartada: arrastra la lógica de diálogo, temporizador y
  `localStorage` que aquí no aplica.
- *Alternativa*: script inline. Descartada: el tema pide módulos para componentes con estado y el inline ya está
  ocupado por la puerta de acceso, que debe ejecutarse antes de pintar.

Se copia la lógica de validación del modal (mismos nombres de campo `first_name`, `last_name`, `visitor_type`,
`birthday`, `phone`, `email`, misma regex de teléfono `^[0-9+\s()-]+$`, `max` del cumpleaños = hoy) en vez de
importarla, porque en el modal son miembros privados de la clase.

### Mapeo del payload

```
email     ← email
firstName ← first_name
lastName  ← last_name
phone     ← phone
fields[data-field-visitor-type] ← "Local" | "Turista"   (radio local / tourist)
fields[data-field-birthday]     ← birthday (YYYY-MM-DD del <input type="date">)
consent   ← consent_whatsapp || consent_email   (casillas opcionales)
```

Los canales elegidos no viajan por separado: el club no tiene campos para ellos. Si algún día los crea, se suman
como nuevas claves `fields[...]` configurables, igual que las dos actuales.

La URL y las dos claves viajan como `data-*` en el custom element, escapadas desde los settings. El JS valida que
la URL sea `https:` con `URL` antes de enviar.

### Settings

- Club: `endpoint_url` (text, default la URL del club), `field_key_visitor_type`, `field_key_birthday` (text, con
  las claves actuales por defecto).
- Imágenes: `banner_image`, `banner_image_mobile`, `panel_image`.
- Textos: `heading` (inline_richtext, para poner en negrita parte del título), `text` y `legal_text` (richtext),
  etiquetas y placeholders de cada campo, `promos_heading`, `label_consent_whatsapp`, `label_consent_email`,
  `privacy_label` + `privacy_url` (url), `button_label`, `sending_label`, textos de éxito y error y mensajes de
  validación.
- Colores (type color): `panel_background`, `text_color`, `card_background`, `card_border`, `input_border`,
  `accent_color`, `accent_text_color`; más `corner_radius`, `color_scheme` y los dos paddings.
- Se eliminan `customer_tags`, `name_required`, `heading_preset`, `max_width`, `content_alignment`, `consent_text` y
  `validation_consent`. `templates/page.bienvenida.json` replica los defaults; las tres imágenes y `privacy_url`
  quedan fuera para seguir vacías.

Se usa `text` y no `url` para el endpoint porque el modal ya usa `text` y el tipo `url` del editor está pensado para
enlaces de la tienda.

### Maquetación

- Contenedor `section section--page-width`, el mismo que usan `snippets/section.liquid` y `hero-text`: sigue el ancho
  de página de los ajustes del tema. El anterior `page-width-content` limitaba la sección a 42rem.
- Banner con `<picture>`: `<source media="(max-width: 749px)">` para la imagen de móvil y la de escritorio como
  respaldo; carga `eager` con `fetchpriority="high"` porque está arriba del pliegue.
- Panel y tarjeta en grilla `9fr 11fr` desde 750 px, apilados por debajo. La imagen del panel crece hasta su borde
  inferior con `object-fit: cover`.
- Imágenes vacías: `placeholder_svg_tag` (`hero-apparel-1` en el banner, `lifestyle-1` en el panel) con relación de
  aspecto fija, porque el SVG no tiene tamaño propio.
- Colores como propiedades `--bienvenida-*` en línea sobre el contenedor de la sección. Casillas y radios nativos
  con `accent-color`, en vez de controles dibujados: conservan teclado y lectores de pantalla sin JS extra.
- Canales en un `<fieldset>` con `promos_heading` como `<legend>` y `aria-describedby` al texto legal.

- *Alternativa*: bloques de tema por cada pieza. Descartada: el diseño tiene una sola composición fija y los
  settings cubren la edición pedida sin el costo de presets y bloques.

### Éxito sin recarga

El éxito se pinta en el cliente (se oculta `formPanel`, se muestra `success` y se enfoca), por lo que la página ya
no depende de `sessionStorage` para sobrevivir a la recarga tras el envío. La puerta se deja como está.

### Honeypot

Se replica el campo trampa `company` del modal (oculto, `tabindex="-1"`, `autocomplete="off"`): si viene relleno se
simula éxito sin enviar. Es barato y reduce spam en un endpoint público.

## Risks / Trade-offs

- [CORS] → Resuelto: el club autoriza `hopeheladeria.com`, `www.hopeheladeria.com` y `hopesweet.myshopify.com`.
  `127.0.0.1:9292` no, así que con `theme dev` se prueba con respuestas simuladas. Un dominio nuevo de la tienda
  requiere pedir su alta al club.
- [El club rechaza `consent: false`] → Quien no marque ningún canal ve "Confirma que quieres recibir promociones." y
  no queda registrado. Mitigación: pedido al backend que acepte registros sin consentimiento; el formulario ya
  envía `false` y no requiere cambios cuando lo hagan.
- [Los canales elegidos no llegan al club] → Solo viaja `consent`. Se resuelve si el club agrega campos por canal.
- [Script global de Rosetta] → `layout/theme.liquid` carga `shopify-formularios.js` en todas las páginas. No
  interviene en este formulario; se deja documentado para no confundirlo con él.
- [Duplicación de lógica con `modal-descuento.js`] → Aceptado; ambos archivos documentan el mismo contrato de
  campos. Si cambia uno, revisar el otro.
- [Se pierde la etiqueta `qr-local` en Shopify] → Decisión del negocio; queda registrado en el spec (REMOVED).
- [La URL del endpoint y las claves son visibles en el HTML] → Son públicas por naturaleza (el formulario se envía
  desde el navegador). No se agregan secretos.
- [Formato del teléfono] → Solo se validan caracteres permitidos, no el prefijo internacional. Si el club exige
  E.164, devolverá 4xx y se mostrará su mensaje.

## Migration Plan

1. Implementar en `develop` y probar con `shopify theme dev` en `/pages/contact?view=bienvenida&t=…`, cubriendo
   validación y estados de error sin hacer envíos reales (interceptando la petición en Playwright).
2. Confirmar CORS con el proveedor del club (hecho el 2026-12-15).
3. Un único envío real de prueba, solo con autorización explícita del usuario y un correo que él indique.
4. Paso a `main` solo cuando el usuario lo autorice.

Rollback: revertir el commit; la sección vuelve al `form 'customer'`.

## Open Questions

- ¿El club agregará campos por canal (WhatsApp / correo)? Si lo hace, se suman como claves configurables sin
  cambiar el enfoque.
