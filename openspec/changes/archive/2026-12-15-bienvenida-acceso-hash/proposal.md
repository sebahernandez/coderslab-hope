# Proposal

## Why

La landing privada de bienvenida por QR (`sections/bienvenida-form.liquid`) valida el acceso comparando `?t=` con un
token que se imprime **en texto plano** dentro de un `<script>` inline: cualquiera que abra "ver código fuente"
obtiene el token y puede compartir la URL de acceso. Además la plantilla no emite `noindex`, así que la página
depende solo de que nadie descubra el handle para no terminar indexada. Como la sección todavía no se publicó
(archivos sin commit), es el momento de corregir el contrato antes de que existan datos guardados.

## What Changes

- **BREAKING** (sin impacto real: nunca se desplegó): el setting `access_token` (token en texto plano) se reemplaza
  por `access_token_hash`, que guarda el SHA-256 en hexadecimal del token. El token en claro deja de existir en el
  tema, en `templates/page.bienvenida.json`, en el repositorio y en el HTML servido.
- La validación en el navegador calcula el SHA-256 del `?t=` recibido con Web Crypto (`crypto.subtle.digest`) y lo
  compara con el hash configurado; si no coincide, redirige al inicio como hoy.
- El acceso recordado en `sessionStorage` guarda el hash, nunca el token.
- Si el hash configurado no es un SHA-256 válido (64 caracteres hex), la sección no aplica la puerta y lo indica en
  el editor, en lugar de bloquear a todos los visitantes.
- Las páginas con la plantilla `page.bienvenida` emiten `<meta name="robots" content="noindex, nofollow">` en el
  `<head>`, independientemente del metafield `seo.hidden`.
- Validación previa en `develop` (tema HOPE-development) con un set de pruebas manuales/Playwright antes de
  cualquier merge a `main`.

## Capabilities

### New Capabilities
- `bienvenida-qr`: landing privada de registro por QR del local — acceso por hash SHA-256 del token, memoria de
  acceso en la sesión, formulario de cliente con etiquetas y exclusión de buscadores (`noindex`).

### Modified Capabilities
<!-- Ninguna: el filtro de páginas seo.hidden en la búsqueda predictiva no cambia de comportamiento. -->

## Impact

- `sections/bienvenida-form.liquid`: script de acceso, schema (setting `access_token_hash`), contrato de sección.
- `templates/page.bienvenida.json`: clave de setting renombrada.
- `layout/theme.liquid` (o `snippets/meta-tags.liquid`): meta robots condicionado a la plantilla.
- Sin dependencias nuevas; Web Crypto está disponible en contextos seguros (HTTPS de Shopify y `127.0.0.1`).
- Despliegue: rama `develop` → tema HOPE-development para pruebas; `main` solo tras aprobación explícita.
- Límite que se mantiene: sigue siendo una puerta del lado del cliente (el HTML del formulario se sirve igual);
  el hash evita filtrar el secreto, no reemplaza una autenticación de servidor.
