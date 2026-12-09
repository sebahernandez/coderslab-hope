# Design

## Context

- `sections/header-announcements.liquid` renderiza los bloques `_announcement` dentro de
  `<announcement-bar-component>` (deslizador con fundido). `assets/announcement-bar.js` solo se carga con
  más de un bloque. Hoy hay un único bloque (`announcement_whatsapp` en `sections/header-group.json`).
- `blocks/_announcement.liquid` envuelve el texto en `<slideshow-slide>` con tipografía por bloque
  (`typography-style`) y un enlace superpuesto opcional (`block.settings.link`). El texto es
  `inline_richtext` y ya contiene un `<a target="_blank">` hacia WhatsApp.
- Horizon ya trae una marquesina: `sections/marquee.liquid` + `assets/marquee.js` (`<marquee-component>`,
  clase `Component`). Mide el ancho, clona ítems hasta llenar la pantalla, duplica el contenido para el
  bucle (`translate3d(-50%)`), recalcula en `resize`, frena suavemente en hover y respeta
  `prefers-reduced-motion` en CSS. Limitaciones relevantes:
  - Duración = `ceil(anchoComponente / speedFactor / 2)` s: el ritmo en px/s varía con la relación entre
    largo del texto y viewport (con un texto de ~500 px, en móvil de 375 px va ~2,5× más rápido que en
    1440 px).
  - Los clones solo llevan `aria-hidden` en la copia final; las repeticiones internas no, y ningún clon es
    `inert`, así que los enlaces repetidos son tabulables.
- `sections/marquee.liquid` declara `disabled_on: header`, por eso no se puede usar tal cual en el grupo
  del encabezado; se reutiliza el componente, no la sección.
- El encabezado "glass" mantiene la barra visible encima (commit `e6a851c`); no se toca su apilado.

## Goals / Non-Goals

**Goals:**

- Reutilizar `<marquee-component>` en lugar de crear otra implementación.
- Velocidad en px/s constante entre viewports y largos de texto.
- Cero regresión del modo estático y de la sección `marquee` existente.

**Non-Goals:**

- Cambiar dirección o el carácter separador desde el editor.
- Botón visible de pausa/reproducción (cubierto por pausa en hover/foco y movimiento reducido).
- Cambios en `assets/announcement-bar.js`.

## Decisions

### 1. Dos ramas de marcado en la sección, elegidas por `animation_mode`

`animation_mode` (`select`: `marquee` | `static`, por defecto `marquee`). En `static` se renderiza el
árbol actual sin cambios (incluida la carga condicional de `announcement-bar.js`). En `marquee`:

```liquid
<script src="{{ 'marquee.js' | asset_url }}" type="module" fetchpriority="low"></script>
<marquee-component class="announcement-marquee" data-speed-pps="{{ marquee_speed × 12 }}">
  <div class="marquee__wrapper" ref="wrapper">
    <div class="marquee__content" ref="content">
      <div class="marquee__repeated-items">{% content_for 'blocks' %}</div>
    </div>
  </div>
</marquee-component>
```

Se reutilizan las clases `marquee__*` y los keyframes `marquee-motion`. Como `{% stylesheet %}` de
`sections/marquee.liquid` solo llega a páginas que renderizan esa sección, la barra declara en su propio
`{% stylesheet %}` las reglas mínimas bajo `.announcement-marquee` (wrapper flex `fit-content`, `nowrap`,
`overflow: hidden`, animación con `--marquee-gap: 0px` y su propio `@keyframes announcement-marquee`) para
no depender del orden de carga ni de la otra sección.

`{% content_for 'blocks' %}` se captura una sola vez al inicio (`blocks_html`) y cada rama imprime la
captura: Shopify rechaza el archivo ("Duplicate entries for content_for 'blocks'") si aparece dos veces,
aunque las ramas sean excluyentes.

Todos los `{% stylesheet %}` del tema se compilan en un único bundle, así que la regla
`marquee-component:not([data-disabled]) .marquee__wrapper` de `sections/marquee.liquid` (especificidad
0,2,1) aplica también aquí y depende de `--marquee-direction`, que esta barra no define (animación
inválida → `none`). Las reglas de la barra se anclan con `.announcement-bar .announcement-marquee …`
(0,3,0) para ganarle.

*Alternativa descartada:* marquesina nueva solo con CSS y repeticiones calculadas en Liquid. Duplica una
responsabilidad que el tema ya resuelve, y estimar anchos por número de caracteres es frágil.

### 2. `_announcement` en modo marquesina renderiza en línea con separador

El bloque lee `section.settings.animation_mode` (ya usa `section.blocks`). En `marquee` renderiza:

```liquid
<span class="announcement-marquee__item" {{ block.shopify_attributes }} style="{% render 'typography-style' … %}">
  <span class="announcement-marquee__text">{{ block.settings.text }}</span>
  <span class="announcement-marquee__separator" aria-hidden="true">|</span>
</span>
```

El separador va dentro de cada ítem, así los clones que genera `marquee.js` lo heredan y se obtiene
`A | B | A | B | …` sin lógica extra. Espaciado del separador con `padding-inline` usando tokens de
espaciado del tema. Si existe `block.settings.link`, el texto se envuelve en `<a>` en lugar del enlace
superpuesto absoluto. En `static` el bloque renderiza exactamente su marcado actual.

### 3. Extender `assets/marquee.js` de forma retrocompatible

Dos cambios acotados, ambos inactivos para la sección `marquee` existente salvo el de accesibilidad:

- **Velocidad en px/s**: si el elemento tiene `data-speed-pps`, `#calculateSpeed()` devuelve
  `anchoDeContent / pps` (segundos, sin `ceil`, mínimo 1). Sin el atributo, se mantiene la fórmula actual
  con `data-speed-factor`. Como `content` siempre cubre al menos el viewport, el ritmo es constante en
  móvil y escritorio.
- **Clones decorativos**: las repeticiones añadidas por `#addRepeatedItems()` y la copia de
  `#duplicateContent()` reciben `aria-hidden="true"` y sus elementos enfocables `tabindex="-1"`. Solo el
  primer `marquee__repeated-items` queda accesible, pero todos los enlaces visibles siguen clickeables.
  Se descartó `inert` (primera versión): también bloquea el clic, y el número visible casi siempre es
  una copia (detectado en vivo, 2026-12-09).
- **Fondo**: `blocks/_marquee.liquid` compila `marquee-component { background-color: var(--color-background) }`;
  la barra lo anula con `.announcement-bar .announcement-marquee { background-color: transparent }`, porque
  el fondo del esquema ya lo pinta la sección y un color con alfa se duplicaba en una franja más oscura.

*Alternativa descartada:* subclase o componente nuevo `announcement-marquee`. Duplica clonado, resize y
frenado; la extensión por atributo es más pequeña y mantiene un solo dueño del comportamiento.

### 4. Ajuste de velocidad

`marquee_speed` (`range` 1–10, paso 1, por defecto 5, `visible_if` modo `marquee`). Se traduce a px/s en
Liquid (`× 12` → 5 ≈ 60 px/s). "Más alto = más rápido", como espera el comerciante.

### 5. Pausa y movimiento reducido

- Hover: se conserva el frenado suave hasta 0 de `marquee.js` (cumple "se detiene").
- Foco: `.announcement-marquee:focus-within .marquee__wrapper { animation-play-state: paused; }`.
- `@media (prefers-reduced-motion: reduce)`: sin animación (igual que la sección `marquee`); se muestra el
  primer grupo con `overflow: hidden` y el resto queda recortado sin desbordar.

### 6. Contenedor y desborde

`.announcement-marquee { display: block; overflow: hidden; min-width: 0; }`. En la rama marquesina no hay
flechas ni `max-width: 680px`; ocupa el ancho de la sección (`page-width`/`full-width`). Bordes laterales
con `mask-image` lineal suave para la entrada/salida del texto. La altura queda definida por la línea de
texto y el padding configurado, igual que hoy.

### 7. Contenido del anuncio

Se edita el valor guardado en `sections/header-group.json`:
`Haz tu pedido online, entrega en todo Tucacas. <a href="https://wa.me/584247941115" target="_blank"
title="WhatsApp">+58 424 794 1115</a>`. Se usa `wa.me` (formato corto oficial). El texto sigue siendo
contenido editable del comerciante.

### 8. Schema y traducciones

- Nuevos ajustes al inicio del schema: `animation_mode` y `marquee_speed`.
- `speed` existente gana `"visible_if": "{{ section.settings.animation_mode == 'static' }}"`; su ID y valor
  guardado no cambian.
- Etiquetas en `locales/en.default.schema.json` y `locales/es.schema.json`, reutilizando claves existentes
  cuando sirvan (`names.marquee` ya existe) y agregando solo las que falten.
- `header-group.json` guarda `animation_mode: "marquee"` y `marquee_speed: 5`.

## Risks / Trade-offs

- [Editar `marquee.js` diverge del Horizon base] → cambios mínimos, retrocompatibles y documentados con
  comentario; la sección `marquee` se verifica sin regresión.
- [`inert` en clones afecta la selección de bloques en el editor] → el bloque original conserva
  `shopify_attributes` y sigue siendo seleccionable.
- [Fuentes grandes cambian el ancho de `content`] → la duración se calcula sobre el ancho medido, así que
  el ritmo en px/s se mantiene.
- [El editor de Shopify commitea `header-group.json`] → `git fetch` + rebase antes de pushear.
- [RTL] → los keyframes usan `-50%`; en RTL la dirección visual se invierte pero el bucle sigue sin
  huecos. La tienda es LTR; fuera de alcance.

## Migration Plan

1. Implementar en `develop`, verificar con `shopify theme dev` y Playwright (320/375 px, 1440/2560 px,
   reduced motion, modo estático con 1 y 3 anuncios, sección `marquee` existente si está en alguna página).
2. Merge a `main` solo cuando el usuario lo pida (publica en vivo).
3. Rollback: cambiar `animation_mode` a `Estático` desde el editor, o revertir el commit.
