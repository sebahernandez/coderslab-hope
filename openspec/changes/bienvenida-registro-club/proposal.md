# Proposal

## Why

La landing de bienvenida del QR del local hoy registra al visitante como cliente de Shopify (nombre + correo,
etiqueta `qr-local`). El negocio necesita que esas personas queden inscritas en el club de fidelización de Rosetta
Market Group, que tiene su propio endpoint de suscripción y pide más datos (apellido, teléfono, local o turista,
cumpleaños y consentimiento).

## What Changes

- **BREAKING**: el formulario de `sections/bienvenida-form.liquid` deja de usar el `form 'customer'` de Shopify.
  Ya no se crea ni se etiqueta ningún cliente de Shopify desde esta página.
- El formulario envía un `POST` JSON al endpoint del club
  (`https://club.rosettamarketgroup.com/api/v1/formularios/cmxosseg500019180a9ff5b11/suscripciones`) con
  `email`, `firstName`, `lastName`, `phone`, `fields` y `consent`.
- Campos nuevos, todos obligatorios: apellido, teléfono, "Local o turista" (valores `Local` / `Turista`, enviado en
  `fields.campo_0b09118fa30647ca95c209aeb709f21d`), fecha de cumpleaños (`YYYY-MM-DD`, enviada en
  `fields.campo_d4388b3103084d5ebb5322fb948af40b`) y casilla de consentimiento.
- Envío sin recarga de página, con validación en el navegador, estado de envío, éxito y error accesibles.
- La URL del endpoint y las claves de los dos campos personalizados pasan a ser settings de la sección, con los
  valores actuales como default, para que un cambio de formulario en el club no requiera tocar código.
- Se elimina el setting `customer_tags` (etiquetas del cliente de Shopify), que deja de tener efecto.
- La puerta de acceso por hash (`?t=`) y el `noindex` de la plantilla no cambian.

## Capabilities

### New Capabilities

- Ninguna.

### Modified Capabilities

- `bienvenida-qr`: el requisito "Registro del cliente con etiquetas" se reemplaza por el registro en el club vía
  endpoint externo, con los campos, validaciones y estados nuevos. La capability la introduce el cambio
  `bienvenida-acceso-hash`, que debe archivarse antes que este.

## Impact

- `sections/bienvenida-form.liquid`: markup del formulario, settings y estilos.
- Nuevo `assets/bienvenida-form.js` (custom element que valida y envía).
- `templates/page.bienvenida.json`: settings nuevos y eliminación de `customer_tags`.
- Dependencia externa: el endpoint del club debe aceptar peticiones del navegador desde el dominio de la tienda
  (CORS). Un preflight de prueba devolvió `404 Formulario no disponible.` sin cabeceras CORS; hay que confirmarlo
  con el proveedor del club antes de publicar.
- Los visitantes del QR dejan de aparecer como clientes de Shopify con la etiqueta `qr-local`.
