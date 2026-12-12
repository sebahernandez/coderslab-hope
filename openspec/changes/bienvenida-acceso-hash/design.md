# Design

## Context

- `sections/bienvenida-form.liquid` y `templates/page.bienvenida.json` existen solo en el working tree (sin commit,
  nunca desplegados). No hay datos guardados en ninguna tienda: se puede renombrar el setting sin migración.
- Hoy el script inline compara `?t=` con `{{ access_token | json }}` (token en claro) y guarda el token en
  `sessionStorage` bajo `bienvenida-access:<section.id>`.
- Liquid no expone el query string de forma fiable y Shopify cachea páginas completas: la validación por `?t=` solo
  puede ocurrir en el navegador.
- Ningún archivo del tema emite meta robots hoy (`layout/theme.liquid` renderiza `snippets/meta-tags.liquid` en el
  `<head>`). El metafield `seo.hidden` ya se usa para sacar páginas de la búsqueda predictiva.
- El repositorio sincroniza con Shopify: `develop` → tema HOPE-development, `main` → tema live.

## Goals / Non-Goals

**Goals:**
- Que el secreto en claro no exista en ningún artefacto del tema ni del repositorio.
- Mantener el comportamiento actual de la puerta (redirección, acceso recordado, sin efecto en el editor).
- `noindex, nofollow` garantizado por plantilla.

**Non-Goals:**
- Autenticación del lado del servidor o protección del HTML del formulario frente a quien desactive JavaScript.
- Rotación automática de tokens o tokens por visitante.
- Bloquear la URL en `robots.txt` (impediría que los buscadores lean el `noindex`).

## Decisions

### D1. El setting guarda el hash, no el token
Nuevo setting `access_token_hash` (texto). El comerciante genera el hash fuera de Shopify
(`printf '%s' 'TOKEN' | shasum -a 256`) y pega los 64 caracteres; el `info` del schema lo explica.
- *Alternativa*: mantener el token en el setting y emitir `{{ token | sha256 }}`. Oculta el token del HTML pero lo
  deja en `templates/page.bienvenida.json`, que viaja a GitHub en cada "Update from Shopify". Descartada: el pedido
  es que el secreto no se filtre en el código.

### D2. Verificación en el navegador con Web Crypto
`crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))` → hex → comparación con el hash normalizado
(`strip` + `downcase` en Liquid). Sin dependencias nuevas; disponible en HTTPS y `127.0.0.1`.
- Si `crypto.subtle` no existe (contexto no seguro), se trata como acceso no válido salvo acceso recordado.

### D3. Ocultar el contenido mientras se verifica
`digest` es asíncrono, así que el formulario podría verse un instante antes de redirigir. El script inline (antes
del markup) marca el contenedor con un atributo de "verificando" de forma síncrona; el CSS de la sección lo oculta
con `visibility: hidden`. Al validar se quita el atributo; si falla, `location.replace` al inicio.
Sin JavaScript el atributo nunca se pone y la página se ve (misma garantía suave que hoy).
- *Alternativa*: no ocultar. Descartada por el destello del formulario a visitantes sin acceso.

### D4. Acceso recordado con el hash
`sessionStorage['bienvenida-access:<section.id>'] = hash`. Si coincide con el hash vigente, se omite el cálculo.
Cambiar el hash invalida accesos previos. Errores de storage se ignoran (modo privado).

### D5. Validación del hash en Liquid
Normalizar (`strip | downcase`), exigir `size == 64` y que, tras `remove` de los 16 dígitos hex, quede vacío. Si es
inválido: no se emite el script y, solo con `request.design_mode`, se renderiza un aviso visible para el comerciante.
El texto del aviso sigue la convención actual de la sección (textos en español directamente en el schema y el
markup, sin claves `t:`), ya que solo lo ve el comerciante.

### D6. `noindex` en `snippets/meta-tags.liquid`
`{%- if template.name == 'page' and template.suffix == 'bienvenida' -%}<meta name="robots" content="noindex, nofollow">{%- endif -%}`.
El snippet ya es el dueño de las metas del `<head>`; se renderiza una vez por página.
- *Alternativa*: depender de `seo.hidden`. Descartada como única garantía: es un paso manual por página y el pedido
  es que la plantilla sea `noindex`. Se sigue recomendando activar `seo.hidden` para sacarla del sitemap.

## Risks / Trade-offs

- [El hash es público y un token corto se descifra por fuerza bruta] → `info` del setting exige un token largo y
  aleatorio (≥ 20 caracteres, p. ej. `openssl rand -hex 12`).
- [Puerta solo de cliente: con JS desactivado o `curl` se ve el formulario] → aceptado y documentado en el contrato
  de la sección; el handle impredecible y `noindex` siguen siendo la protección principal.
- [Destello del formulario] → D3.
- [La meta robots se duplica si Shopify ya la emite vía `content_for_header` con `seo.hidden`] → aceptable para
  crawlers; se verifica en develop y, si se duplica, se documenta.

## Migration Plan

1. Implementar en `develop`, push → tema HOPE-development (sincroniza solo).
2. Ejecutar la batería de pruebas de `tasks.md` contra HOPE-development.
3. Solo con aprobación explícita del usuario: merge a `main` (fetch + rebase previo por los commits del editor).
4. En el admin: asignar la plantilla a la página, pegar el hash, activar `seo.hidden` y regenerar el QR con el
   nuevo token.
- Rollback: vaciar el setting de hash desactiva la puerta sin desplegar; revertir el commit en `develop`/`main`
  restaura el estado anterior.
