# Proposal

## Why

Hope quiere captar datos de contacto de los visitantes del home, con consentimiento de marketing, a cambio de un 10% de descuento en la próxima compra. El cupón lo genera y asigna un backoffice externo al correo del cliente. El tema solo necesita capturar los datos y enviarlos a un endpoint, que por ahora es temporal.

## What Changes

- Nueva sección `modal-descuento`, agregada solo al template del home (`templates/index.json`), que renderiza un modal (`<dialog>`) centrado vertical y horizontalmente en la pantalla.
- Layout dividido en dos: imagen a la izquierda y formulario a la derecha, con el mismo ancho, en escritorio. En móvil la imagen va arriba y el formulario abajo. Si el comerciante no sube imagen, se usa un placeholder.
- Campos del formulario: Nombre, Apellido, ¿Local o turista?, Fecha de cumpleaños, Teléfono y Correo electrónico. Además, dos casillas de consentimiento independientes y sin marcar por defecto: recibir información por mail y recibir información por SMS.
- Un módulo JavaScript (`assets/modal-descuento.js`) controla la apertura (con retraso configurable), el cierre, la frecuencia de aparición por visitante, la validación y el envío.
- El envío hace POST de los datos en JSON a una URL configurable en la sección (el endpoint temporal), con estados de carga, éxito y error.
- Textos, imagen, retraso, frecuencia y URL del endpoint son ajustes de la sección que edita el comerciante.

## Capabilities

### New Capabilities
- `modal-descuento`: modal de captación en el home que ofrece un 10% de descuento a cambio de datos de contacto y consentimientos de marketing, y los envía a un endpoint externo.

### Modified Capabilities
<!-- Ninguna: no cambia el comportamiento de capacidades existentes. -->

## Impact

- **Código nuevo:** `sections/modal-descuento.liquid` (markup, CSS en `{% stylesheet %}` y schema) y `assets/modal-descuento.js`, que extiende `DialogComponent` de `@theme/dialog`.
- **Template:** `templates/index.json` suma la instancia de la sección. Ningún otro template la incluye.
- **Integración externa:** el endpoint debe aceptar POST JSON con CORS desde el dominio de la tienda. El backoffice asigna el cupón por correo y queda fuera del alcance del tema.
- **Datos personales:** se envían nombre, teléfono, correo y fecha de cumpleaños a un servicio de terceros. El endpoint debe usar HTTPS.
- **Sin dependencias nuevas** ni apps de Shopify. El modal no crea clientes en Shopify.
