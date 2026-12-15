# Proposal

## Why

La landing de bienvenida del QR del local hoy registra al visitante como cliente de Shopify (nombre + correo,
etiqueta `qr-local`). El negocio necesita que esas personas queden inscritas en el club de fidelización de Rosetta
Market Group, que tiene su propio endpoint de suscripción y pide más datos (apellido, teléfono, local o turista,
cumpleaños y canales de promociones).

## What Changes

- **BREAKING**: el formulario de `sections/bienvenida-form.liquid` deja de usar el `form 'customer'` de Shopify.
  Ya no se crea ni se etiqueta ningún cliente de Shopify desde esta página.
- El formulario envía un `POST` JSON al endpoint del club
  (`https://club.rosettamarketgroup.com/api/v1/formularios/cmxosseg500019180a9ff5b11/suscripciones`) con
  `email`, `firstName`, `lastName`, `phone`, `fields` y `consent`.
- Campos, en este orden: nombre, apellido, "Local o turista" (valores `Local` / `Turista`, enviado en
  `fields.campo_0b09118fa30647ca95c209aeb709f21d`), fecha de cumpleaños (`YYYY-MM-DD`, enviada en
  `fields.campo_d4388b3103084d5ebb5322fb948af40b`), teléfono y correo, todos obligatorios.
- Dos canales de promociones **opcionales** (WhatsApp y correo electrónico) con un texto legal y el enlace a la
  política de privacidad. `consent` se envía `true` si se marca al menos un canal y `false` si no se marca ninguno.
- Nuevo diseño a ancho de página: banner con imagen (escritorio y móvil), panel rosa con título, texto e imagen, y
  tarjeta con el formulario. En móvil se apila banner, panel, formulario. Imágenes, textos y colores son editables
  desde el editor de temas y las imágenes vacías muestran un placeholder.
- Envío sin recarga de página, con validación en el navegador, estado de envío, éxito y error accesibles.
- La URL del endpoint y las claves de los dos campos personalizados pasan a ser settings de la sección, con los
  valores actuales como default, para que un cambio de formulario en el club no requiera tocar código.
- Se eliminan los settings que dejan de tener efecto: `customer_tags`, `name_required`, `heading_preset`,
  `max_width` y `content_alignment`.
- La puerta de acceso por hash (`?t=`) y el `noindex` de la plantilla no cambian.

## Capabilities

### New Capabilities

- Ninguna.

### Modified Capabilities

- `bienvenida-qr`: el requisito "Registro del cliente con etiquetas" se reemplaza por el registro en el club vía
  endpoint externo, con los campos, validaciones y estados nuevos. La capability la introduce el cambio
  `bienvenida-acceso-hash`, que debe archivarse antes que este.

## Impact

- `sections/bienvenida-form.liquid`: markup del formulario y del nuevo diseño, settings y estilos.
- Nuevo `assets/bienvenida-form.js` (custom element que valida y envía).
- `templates/page.bienvenida.json`: settings nuevos y eliminación de los que ya no aplican.
- Dependencia externa (CORS): el club autoriza `https://hopeheladeria.com`, `https://www.hopeheladeria.com` y
  `https://hopesweet.myshopify.com` (verificado el 2026-12-15). `http://127.0.0.1:9292` no está autorizado.
- Dependencia externa (consentimiento): hoy el club rechaza `consent: false` (y su ausencia) con
  `400 "Confirma que quieres recibir promociones."`. Hasta que el backend lo acepte, quien no marque ningún canal no
  queda registrado y ve ese mensaje.
- Los visitantes del QR dejan de aparecer como clientes de Shopify con la etiqueta `qr-local`.
