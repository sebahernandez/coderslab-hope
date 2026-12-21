# Design

## Context

- El boletín es `section_UQAVzq` (tipo genérico `section`, `color_scheme: scheme-boletin`) en `sections/footer-group.json`, con un único bloque `email-signup`.
- `sections/section.liquid` solo ofrece una `background_image` (sin variante móvil). `blocks/email-signup.liquid` toma sus colores del esquema de color; no tiene ajustes de color por elemento. Ese bloque también lo usa `templates/password.json`.
- El proyecto ya resuelve imágenes desktop/móvil con fallback cruzado en `sections/text-image.liquid` y `sections/slide-hope.liquid` (`image_desktop | default: image_mobile`).
- Imagen adjunta: `assets/3.png` (1300×326). Referencia: `assets/4.png`.

## Goals / Non-Goals

**Goals:**
- Sección autocontenida y editable que reproduzca la referencia sin tocar componentes compartidos.

**Non-Goals:**
- No modificar `blocks/email-signup.liquid`, `sections/section.liquid` ni los esquemas de color compartidos.
- No cambiar el destino del envío (sigue siendo el formulario de cliente de Shopify).
- No generar recortes/versiones de mayor resolución de la imagen.

## Decisions

1. **Sección nueva `sections/boletin-hope.liquid` con bloques locales** (`title`, `text`, `form`), en vez de extender `section.liquid` o `email-signup`.
   - Por qué: los colores por elemento y la imagen móvil no existen en los componentes compartidos; agregarlos ahí afectaría todas las secciones genéricas, `cart.json` (scheme compartido) y la página de contraseña. Bloques locales siguen el patrón de `text-image.liquid`.
   - Alternativa descartada: reutilizar `email-signup` como bloque hijo → los colores seguirían atados a un esquema; habría que crear un esquema dedicado y aun así no habría colores de botón/campo independientes.
   - `{% schema %}` con `"blocks"` locales, `max_blocks` razonable, `presets` con title+text+form, `enabled_on.groups: ["footer"]` para que solo se agregue en el footer.

2. **Fondo con `<picture>` + `<source media="(max-width: 749px)">`**, `object-fit: cover` y `object-position` desde el punto focal de cada imagen. Fallback cruzado igual que `text-image.liquid`. `loading="lazy"`, `widths` 375–2600 y `sizes="100vw"`. Imagen decorativa → `alt=""`.
   - Alternativa descartada: `background-image` en CSS → no permite `srcset`/lazy nativo ni alt.

3. **Tarjeta vidrio con custom properties por instancia** (`--boletin-card-bg`, `--boletin-card-blur`, `--boletin-card-border`, `--boletin-card-radius`, `--boletin-card-max-width`, `--boletin-card-padding`) en un `style` inline del wrapper; CSS estático en el `{% stylesheet %}` de la sección. `@supports not (backdrop-filter: blur(1px))` sube la opacidad del relleno. Colores tipo `color` con alpha (Shopify admite `#RRGGBBAA`).

4. **Formulario**: replica la lógica del `email-signup` actual (`form 'customer'`, `contact[tags]=newsletter`, `aria-invalid`/`aria-describedby`, mensajes de éxito/error con íconos y textos de `locales/en.default.json` ya existentes). Botón integrado dentro de la cápsula (posición absoluta en escritorio; en móvil se mantiene integrado con altura táctil ≥ 44 px). IDs con `section.id` para unicidad.

5. **Mayúsculas por CSS** (`text-transform: uppercase` + `letter-spacing` configurable) para preservar el texto original para lectores de pantalla.

6. **Imagen en Archivos de Shopify**: subir `assets/3.png` con `stagedUploadsCreate` + `fileCreate` (`shopify store execute --allow-mutations`) y referenciarla como `shopify://shop_images/<nombre>.png` en `footer-group.json` para `image_desktop` e `image_mobile`.

7. **Migración en `footer-group.json`**: reemplazar la entrada `section_UQAVzq` por `boletin_hope` (tipo `boletin-hope`) en el mismo índice de `order`, trasladando a mano los textos actuales (título, texto, etiqueta del botón).

## Risks / Trade-offs

- [Imagen de 1300×326 se pixela en >1300 px y en móvil (recorte alto)] → `cover` + punto focal; documentar en el resumen que conviene subir versiones de mayor resolución / vertical desde el editor (los ajustes ya lo permiten).
- [`backdrop-filter` cuesta en GPU en móviles] → aplicado solo a la tarjeta; desenfoque configurable (0 lo desactiva).
- [La sync GitHub → Shopify descarta en silencio schemas inválidos (rangos con < 3 pasos, etc.)] → validar rangos y correr `shopify theme check` antes del push; verificar en el editor que la sección aparece.
- [El editor de Shopify commitea `footer-group.json`] → `git fetch` + rebase antes de pushear.
- [Contraste blanco sobre foto clara] → relleno de tarjeta oscuro-vino translúcido por defecto y superposición opcional; verificar 4.5:1 con la config por defecto.

## Migration Plan

1. Implementar y verificar en `develop` (tema HOPE-development) con `shopify theme dev` + Playwright a 1440 y 390 px.
2. Pushear a `main` solo con confirmación explícita del usuario (publica en vivo).
3. Rollback: revertir el commit de `footer-group.json` restaura `section_UQAVzq`; la sección nueva puede quedar en el tema sin uso.
