# Proposal

## Why

Hoy el WhatsApp de contacto de Hope (+58 424 794 1115) solo aparece como enlace social dentro del menú móvil del header, así que un cliente con una duda en una página de producto o en el armador tiene que salir a buscarlo. Un botón flotante siempre visible, con el acabado de los widgets de chat de las tiendas líderes, acorta ese camino y convierte dudas en pedidos.

## What Changes

- Nuevo botón flotante de WhatsApp fijo en la esquina inferior de la pantalla, visible en escritorio y en móvil, en todas las páginas de la tienda.
- Al pulsarlo se abre una tarjeta de chat compacta (cabecera con avatar y nombre de Hope, estado "en línea", mensaje de bienvenida y botón "Iniciar chat") que abre WhatsApp con un mensaje inicial predefinido. Sin JavaScript, el botón es un enlace directo a WhatsApp.
- Burbuja de saludo opcional que aparece unos segundos después de cargar la página y se puede descartar; el descarte se recuerda en el navegador.
- Animaciones sutiles (entrada, pulso de atención, apertura de la tarjeta) con alternativa estática para quien prefiere movimiento reducido.
- Todo configurable por el comerciante desde el editor de temas: activar/desactivar, número, mensaje inicial, textos, avatar, lado (derecha/izquierda), visibilidad por dispositivo y burbuja de saludo. El número viene precargado con el WhatsApp actual de Hope (`584247941115`).

## Capabilities

### New Capabilities
- `whatsapp-flotante`: botón flotante global de contacto por WhatsApp con tarjeta de chat, burbuja de saludo, posición y visibilidad por dispositivo configurables.

### Modified Capabilities

Ninguna. El enlace social de WhatsApp del menú móvil (`social-hope`, `menu-movil`) sigue igual.

## Impact

- Nueva sección `sections/whatsapp-flotante.liquid` (markup, estilos y schema) añadida al grupo `sections/footer-group.json` para que aparezca en todas las páginas.
- Nuevo módulo `assets/whatsapp-flotante.js` para abrir/cerrar la tarjeta y gestionar la burbuja de saludo.
- Reutiliza el icono `whatsapp` de `snippets/icon.liquid`.
- Sin dependencias nuevas ni cambios en carrito, checkout o productos. Convive con el header fijo, los drawers y los modales (que quedan por encima).
