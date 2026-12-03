# Tasks

## 1. Bloque email-signup

- [x] 1.1 Corregir el ajuste `title_font_size` en `blocks/email-signup.liquid` para que aplique un `font-size` inline válido; verificar en el navegador que el título calcula el tamaño configurado
- [x] 1.2 Agregar al schema los ajustes `text` (texto de apoyo, vacío por defecto) y `content_alignment` (`left`/`center`, por defecto `left`), con etiquetas en `locales/*.schema.json` cuando corresponda; verificar que el JSON del schema es válido
- [x] 1.3 Renderizar el encabezado (título + texto de apoyo condicional) dentro del bloque antes del formulario, aplicando la alineación con propiedades lógicas; verificar que el texto vacío no deja un elemento ni un hueco
- [x] 1.4 Ajustar el `{% stylesheet %}`: contraste del input (fondo/borde desde tokens del esquema), botón integrado relleno, foco visible, mensajes de estado alineados y fallback a flecha con alto táctil ≥44 px bajo 750 px; verificar a 1440 px y 390 px sin scroll horizontal

## 2. Esquema de color y composición del footer

- [x] 2.1 Crear `scheme-boletin` en `config/settings_data.json` (base `scheme-2`, input blanco, borde vino translúcido, botón `#630022`/blanco con hover más oscuro); verificar que el esquema aparece en el editor y que `scheme-2` no cambia
- [x] 2.2 En `sections/footer-group.json` (`section_UQAVzq`): eliminar `text_VUWGan` y `text_68EWEi`, asignar `scheme-boletin`, y configurar `email_signup_GfLLyk` con `text`, `content_alignment: center`, `display_type: text`, `style_class: button`, `integrated_button: true`, `label: "Suscribirme"` y un ancho legible; verificar que el orden visual es título → texto → formulario

## 3. Verificación integral

- [x] 3.1 Correr `shopify theme check` y resolver los hallazgos válidos de los archivos tocados
- [x] 3.2 Con Playwright contra `shopify theme dev` (127.0.0.1:9292): verificar cada escenario de `specs/boletin-hope/spec.md` (orden, alineación ±2 px, tamaño de título, contraste del botón, foco con Tab, éxito/error del envío, móvil 390 px) y guardar capturas de escritorio y móvil (éxito/error del envío omitido por decisión del usuario el 2026-12-03 para no crear clientes reales)
- [x] 3.3 Verificar que la página de contraseña sigue renderizando el formulario sin errores y con su configuración guardada (verificado de forma estática: /password redirige al home en theme dev)
- [x] 3.4 Commit en `develop` con mensaje convencional y push a `develop` (no a `main` sin pedido explícito), después de `git fetch` + rebase

## Workflow follow-up

- Archivar el cambio cuando el usuario confirme el resultado en la tienda.
