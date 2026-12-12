# Tasks

## 1. Acceso por hash en la sección

- [x] 1.1 Reemplazar el setting `access_token` por `access_token_hash` en el schema de `sections/bienvenida-form.liquid` (label "Hash SHA-256 del token", `info` con el comando `printf '%s' 'TOKEN' | shasum -a 256` y la recomendación de token ≥ 20 caracteres aleatorios); verificar que el JSON del schema es válido y el nombre sigue ≤ 25 caracteres.
- [x] 1.2 Normalizar y validar el hash en Liquid (`strip | downcase`, `size == 64`, sin caracteres fuera de `0-9a-f` tras los `remove`); verificar con `shopify theme check` y probando en el editor valores vacío, `abc123` y un hash válido.
- [x] 1.3 Reescribir el script inline: marca síncrona de "verificando", lectura de `?t=`, SHA-256 con `crypto.subtle.digest`, comparación hex con el hash, `sessionStorage` con el hash, `location.replace(routes.root_url)` si no coincide, sin efecto en `request.design_mode` ni `Shopify.designMode`; verificar en el código fuente servido que no aparece el token en claro.
- [x] 1.4 Añadir al `{% stylesheet %}` la regla que oculta el contenedor mientras está marcado como "verificando" (`visibility: hidden`) y confirmar que sin JavaScript la página se ve completa.
- [x] 1.5 Mostrar, solo con `request.design_mode`, un aviso cuando el hash configurado es inválido; verificar que en el storefront no se renderiza.
- [x] 1.6 Actualizar `templates/page.bienvenida.json` (clave `access_token_hash: ""`) y el comentario de contrato de la sección (hash, límite de puerta de cliente, cómo generar el hash); verificar que `rg -n "access_token\"" sections templates` no devuelve restos del setting antiguo.

## 2. Exclusión de buscadores

- [x] 2.1 Emitir `<meta name="robots" content="noindex, nofollow">` en `snippets/meta-tags.liquid` cuando `template.name == 'page'` y `template.suffix == 'bienvenida'`; verificar con `curl` (o Playwright) que aparece una sola vez en la página de bienvenida y no en `/pages/contact` ni en la home.

## 3. Pruebas en develop (HOPE-development)

- [x] 3.1 Commit en `develop` (incluyendo el filtro `seo.hidden` pendiente de `sections/predictive-search.liquid`) y push; verificar que el tema HOPE-development refleja los archivos (~30 s).
- [x] 3.2 Sin crear páginas (asignar la plantilla afectaría al tema live, que aún no la tiene): commitear en `develop` el hash del token de prueba `hope-local-2026` y probar en la vista previa de HOPE-development con `/pages/contact?view=bienvenida&preview_theme_id=190603428092`; verificar que el tema recibe el hash. La página real y `seo.hidden` se crean al pasar a producción.
- [x] 3.3 Prueba token correcto: abrir `/pages/<handle>?t=<token>` y verificar que se ve el formulario sin destello ni redirección.
- [x] 3.4 Prueba token incorrecto y sin `?t=` (en ventana nueva): verificar redirección al inicio sin que el formulario llegue a mostrarse.
- [x] 3.5 Prueba de acceso recordado: tras entrar con token, recargar sin `?t=` y verificar que sigue visible; cambiar el hash en el editor y verificar que la recarga sin `?t=` ahora redirige.
- [x] 3.6 Prueba de exposición: en "ver código fuente" y en `sessionStorage` verificar que solo aparece el hash, nunca el token.
- [x] 3.7 Pruebas de configuración: hash vacío (acceso libre), hash mal formado (sin puerta + aviso solo en editor), editor de temas con hash válido (sin redirección).
- [x] 3.8 Prueba de `noindex`: verificar la meta en la página de bienvenida y su ausencia en otras páginas; anotar si Shopify agrega otra meta robots por `seo.hidden`.
- [x] 3.9 Prueba móvil (viewport ~390px) con el flujo de token correcto y verificar diseño y estados de foco.
- [ ] 3.10 Envío real del formulario (crea un cliente con etiqueta `qr-local`): ejecutar solo con confirmación explícita del usuario y un correo de prueba que él indique; verificar mensaje de éxito sin redirección tras la recarga.

## Workflow follow-up

- Con aprobación explícita del usuario: `git fetch` + rebase y merge de `develop` a `main` (publica en el tema live).
- En la tienda live: asignar la plantilla, pegar el hash del token definitivo, activar `seo.hidden` y regenerar el QR.
- Archivar el cambio con `/opsx:archive` una vez verificado.
