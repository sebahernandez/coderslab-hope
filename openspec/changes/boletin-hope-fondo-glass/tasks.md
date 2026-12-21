# Tasks

## 1. Imagen de fondo en Shopify

- [x] 1.1 Subir `openspec/changes/boletin-hope-fondo-glass/assets/3.png` a Archivos de Shopify (`stagedUploadsCreate` + `fileCreate` con `shopify store execute --allow-mutations`) y verificar con una query `files` que el archivo está `READY` y anotar su nombre `shopify://shop_images/...`

## 2. Sección `boletin-hope`

- [x] 2.1 Crear `sections/boletin-hope.liquid` con contrato `{% comment %}`, `<picture>` de fondo desktop/móvil con fallback cruzado, color de fondo sin imagen, superposición opcional y alto mínimo por breakpoint; verificar con `shopify theme check` sin errores
- [x] 2.2 Agregar la tarjeta vidrio (custom properties por instancia, `{% stylesheet %}`, fallback `@supports not (backdrop-filter)`, propiedades lógicas, `min-width: 0`) y verificar en `shopify theme dev` a 1440 px que la foto se ve desenfocada tras la tarjeta
- [x] 2.3 Implementar bloques locales `title` y `text` (texto, tamaño, color, mayúsculas, espaciado entre letras, `block.shopify_attributes`, sin render si vacío) y verificar que eliminar el bloque de texto no deja hueco
- [x] 2.4 Implementar bloque `form` (placeholder, etiqueta de botón, colores de campo/botón, `form 'customer'` con tag newsletter, mensajes éxito/error accesibles, botón integrado ≥ 44 px) y verificar con Tab el foco visible y el nombre accesible en el árbol de accesibilidad de Playwright (sin enviar el formulario: crea clientes reales)
- [x] 2.5 Completar schema (rangos con ≥ 3 pasos, `visible_if`, `enabled_on` footer, preset title+text+form) con etiquetas literales en español (convención de las secciones propias `text-image`/`slide-hope`, que no usan claves `t:`); verificar JSON válido y `shopify theme check` limpio

## 3. Configuración del footer

- [x] 3.1 Reemplazar `section_UQAVzq` por `boletin_hope` (tipo `boletin-hope`) en `sections/footer-group.json` en la misma posición de `order`, con la imagen de 1.1 en escritorio y móvil, textos actuales, mayúsculas, blanco, cápsula clara y botón vino (#630022 / color de marca); verificar que el JSON parsea
- [x] 3.2 Verificar con Playwright en `shopify theme dev` a 1300/1440 px y 390 px: coincide con `assets/4.png`, imagen móvil correcta, sin scroll horizontal, contraste ≥ 4.5:1 en título, texto y botón; y que `/password` sigue renderizando el bloque `email-signup`

## 4. Entrega

- [ ] 4.1 Commit convencional y push a `develop`; verificar en el editor de HOPE-development que la sección aparece en el footer (la sync descarta schemas inválidos en silencio)
- [ ] 4.2 Actualizar la memoria `hope-boletin` con la nueva sección y verificar que el índice MEMORY.md la referencia

## Workflow follow-up

- Publicar en `main` (tema live) solo con confirmación explícita del usuario, haciendo `git fetch` + rebase antes.
- Archivar el cambio con `/opsx:archive` tras la aprobación.
