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

Un preflight `OPTIONS` al endpoint del club con un `Origin` genérico devolvió
`404 {"error":"Formulario no disponible."}` sin cabeceras `Access-Control-*`.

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
consent   ← true (la casilla es obligatoria; no se envía si no está marcada)
```

La URL y las dos claves viajan como `data-*` en el custom element, escapadas desde los settings. El JS valida que
la URL sea `https:` con `URL` antes de enviar.

### Settings

Se agregan `endpoint_url` (text, default la URL del club), `field_key_visitor_type`, `field_key_birthday` (text,
con las claves actuales por defecto), etiquetas de los campos nuevos y el texto del consentimiento (richtext, para
enlazar la política de privacidad). Se eliminan `customer_tags` y `name_required` (el spec exige todos los
campos) y se ajusta `templates/page.bienvenida.json`.

Se usa `text` y no `url` para el endpoint porque el modal ya usa `text` y el tipo `url` del editor está pensado para
enlaces de la tienda.

### Éxito sin recarga

El éxito se pinta en el cliente (se oculta `formPanel`, se muestra `success` y se enfoca), por lo que la página ya
no depende de `sessionStorage` para sobrevivir a la recarga tras el envío. La puerta se deja como está.

### Honeypot

Se replica el campo trampa `company` del modal (oculto, `tabindex="-1"`, `autocomplete="off"`): si viene relleno se
simula éxito sin enviar. Es barato y reduce spam en un endpoint público.

## Risks / Trade-offs

- [CORS: el endpoint no devolvió cabeceras CORS en el preflight] → El `fetch` del navegador fallaría y todos los
  envíos mostrarían el error genérico. Mitigación: antes de publicar, confirmar con el proveedor del club que el
  formulario está activo y que permite `POST` con `Content-Type: application/json` desde el dominio de la tienda
  (preview de desarrollo incluido). Es un bloqueo para publicar, no para implementar.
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
2. Confirmar CORS con el proveedor del club.
3. Un único envío real de prueba, solo con autorización explícita del usuario y un correo que él indique.
4. Paso a `main` solo cuando el usuario lo autorice.

Rollback: revertir el commit; la sección vuelve al `form 'customer'`.

## Open Questions

- Texto definitivo del consentimiento y enlace a la política de privacidad (se puede editar desde el editor; se
  deja un default razonable).
