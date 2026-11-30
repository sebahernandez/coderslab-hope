# Tasks

## 1. Sección y markup

- [x] 1.1 Crear `sections/modal-descuento.liquid` con su contrato de sección y un schema con estos ajustes: imagen, título, subtítulo, etiquetas de los 6 campos y de las 2 casillas, opciones Local/Turista, texto del botón, mensajes de éxito y error, URL del endpoint, retraso (s) y frecuencia (días). Verificar que el JSON del schema es válido y que la sección aparece en el editor del home.
- [x] 1.2 Renderizar `<modal-descuento>` con un `<dialog ref="dialog">` que contenga la columna de imagen (con `image_tag` responsive, o el placeholder `lifestyle-1` si está vacía) y la columna del formulario. El formulario lleva los campos con `<label>` asociado, el grupo de radios en `fieldset`/`legend`, las dos casillas desmarcadas, el honeypot oculto, el botón de cierre con nombre accesible y una región `aria-live` para el estado. Verificar con `shopify theme check` sin errores nuevos.
- [x] 1.3 No renderizar el componente si la URL del endpoint está vacía fuera del editor, y mostrar el aviso dentro del modal en `request.design_mode`. Verificar en el preview que con la URL vacía el modal no aparece en la tienda.

## 2. Estilos

- [x] 2.1 Agregar el CSS en el `{% stylesheet %}` de la sección: grid de 2 columnas iguales en escritorio, una columna con la imagen arriba por debajo de 750 px, centrado del dialog, `max-height: 90dvh` con scroll interno, tokens del tema, propiedades lógicas, estados de error y carga, y `prefers-reduced-motion`. Verificar con Playwright a 1280 px y 375 px: columnas lado a lado o apiladas, modal centrado y sin scroll horizontal.

## 3. Comportamiento JS

- [x] 3.1 Crear `assets/modal-descuento.js` con la clase `ModalDescuento extends DialogComponent`, registrada como `modal-descuento`, y cargarla desde la sección con `<script type="module">`. Verificar que no hay errores en la consola en el home.
- [x] 3.2 Implementar la apertura con retraso tras `load` y la frecuencia en `localStorage` (`hope:modal-descuento`, try/catch): no abrir si fue enviado, ni si fue cerrado dentro de los días configurados. Guardar el cierre al recibir `DialogCloseEvent`. Verificar con Playwright: aparece, cerrar y recargar no lo vuelve a mostrar, y borrar la clave lo vuelve a mostrar.
- [x] 3.3 Implementar la validación por campo (`checkValidity`, mensajes enlazados con `aria-describedby`, foco en el primer campo inválido, `max` de la fecha = hoy). Verificar con Playwright que un campo vacío y un correo inválido bloquean el envío y muestran su error.
- [x] 3.4 Implementar el envío: POST JSON con el payload del design (decisión 5), `AbortController` con timeout de 10 s, guarda contra doble envío, honeypot, estado de éxito (reemplaza el formulario y guarda `submitted`) y estado de error (conserva los datos y permite reintentar). Verificar con Playwright interceptando la request (`page.route`) los casos 200, 500 y timeout, y que el payload tiene las claves y los booleanos correctos.
- [x] 3.5 Integrar el editor de temas: no abrir solo cuando `Shopify.designMode` está activo, abrir en `shopify:section:select` y cerrar en `shopify:section:deselect`. Verificar seleccionando la sección en el editor.

## 4. Integración en el home y verificación

- [x] 4.1 Agregar la instancia de la sección a `templates/index.json` (en `sections` y `order`) con la URL demo `https://jsonplaceholder.typicode.com/posts` y el mensaje de éxito "Aún no disponible, te avisaremos.". Verificar que aparece solo en `/` y no en `/products/helado-hope` ni en `/cart`.
- [x] 4.2 Probar de punta a punta contra el endpoint temporal en `shopify theme dev`: enviar un formulario real, confirmar que el JSON llega con todos los campos y que se ve el mensaje de éxito. Probar con teclado: Tab dentro del modal, Escape cierra y el foco vuelve a la página.
- [x] 4.3 Correr `shopify theme check` y resolver los hallazgos válidos de los archivos nuevos.

## Workflow follow-up

- Commit y push a `develop`. Pasar a `main` solo con confirmación explícita, porque publica en vivo.
- Reemplazar la URL temporal por la definitiva del backoffice cuando esté lista.
- Archivar el cambio con `/opsx:archive` tras verificar.
