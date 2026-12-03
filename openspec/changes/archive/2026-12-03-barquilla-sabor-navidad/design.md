# Design

## Context

- Motivación y alcance: ver proposal.md. Comportamiento: `sabor-del-mes` y `bases-helado` (sin cambios).
- `snippets/hope-base-options.liquid` lista las entradas `sabor_del_mes` publicadas (Activas) y
  descarta las que tienen un `producto` distinto del actual o fechas fuera de rango. En la Barquilla
  arma la tarjeta con `nombre`, `subtitulo_opcion` (por defecto "Sabor especial · Edición limitada"),
  `miniatura` (respaldo: `imagenes_barquilla.base`) y expone `imagenes_barquilla` en
  `[data-base-previews]`. La etiqueta del carrito es `<nombre> (Sabor especial)`.
- `assets/barquillo-customizer.js` (`setPreview`) muestra para una base no permanente
  `siropes[idSirope]` y, si falta, `base`. Si faltan las dos cae al cono clásico. Por eso la foto
  `base` es obligatoria antes de activar.
- La entrada `navidad` (`gid://shopify/Metaobject/669617979644`) hoy está en `DRAFT`, `orden` 3, tipo
  "Sabor especial", sin producto, miniatura, fechas ni `imagenes_barquilla`. Ningún template ni
  setting referencia su handle (el setting "Forzar entrada" de la Barquilla está vacío).
- Fotos en Shopify Files: `public/torta-negra/principal-sirope-aplicado/clasico`
  (Directory/47084198559996, 4 archivos) y `.../premium` (Directory/47084198985980, 17 archivos),
  todas PNG 1024×1536. Como ya existían archivos con el mismo nombre (Dulce de leche), Shopify les
  agregó un sufijo: `barquilla-<sirope>_<uuid>.png`. Se comparó `barquilla-nutella_…png` con las
  fotos de Dulce de leche: mismo encuadre 2:3 y misma silueta, así que la calibración `0.79` de la
  burbuja "+1" sigue sirviendo.
- El equipo subirá a la misma estructura la foto del cono de Navidad sin sirope y la de
  Buenissimo White.

## Goals / Non-Goals

**Goals:**
- Que `imagenes_barquilla.siropes` de Navidad tenga exactamente los 22 ids de
  `custom.opciones_customizador` del Barquillo, y `base` con el cono de Navidad sin sirope.
- Que la entrada solo se publique cuando la vista previa no pueda caer en el cono clásico.

**Non-Goals:**
- Cambiar el tema, el banner (Navidad no lleva banner en este change), precios o variantes.
- Crear entradas de Navidad para Helado Hope o Mixo Hope.
- Fechas automáticas: la entrada queda sin `fecha_inicio` ni `fecha_fin`.

## Decisions

1. **Reutilizar la entrada `navidad` y renombrar su handle a `navidad-barquilla`.** Se fija
   `producto` = Barquillo (`gid://shopify/Product/15447288709372`). Así se sigue la convención por
   producto (`alegria-barquilla`, `dulce-de-leche-barquilla`) y queda libre `navidad` para Helado Hope
   si se extiende.
   *Alternativa descartada:* crear `navidad-barquilla` nueva y dejar `navidad` en Borrador. Quedaría
   una entrada sin producto que, si alguien la activa, aparece en los tres armadores sin fotos.
   El id de tarjeta pasa de `mo-navidad` a `mo-navidad-barquilla`; no hay pedidos ni settings que
   dependan de él porque la entrada nunca estuvo publicada.

2. **Mapa de ids de sirope a archivos: el mismo de Dulce de leche, sin el sufijo `_<uuid>`.** El
   nombre base del archivo se obtiene quitando `barquilla-`, el sufijo `_<uuid>` y la extensión. Ids
   con nombre distinto: `crema-pistacho-salado`→`crema-de-pistacho-salado`,
   `crema-pistacho-dulce`→`crema-de-pistacho-dulce`,
   `crema-avellana-tostada`→`crema-de-avellana-tostada`, `crema-parchita`→`crema-de-parchita`,
   `crema-choco-avellana`→`crema-choco-avellana-con-trozos`,
   `crema-mango-parchita`→`crema-de-mango-con-parchita`, `buenissimo-blanco`→`buenissimo-white`,
   `variegato-gran-crocante`→`variegato-gran-croccante`. El resto coincide con el id.
   Las fotos se buscan **solo dentro de las carpetas de `torta-negra`**, nunca por nombre en todo
   Files, porque los mismos nombres existen en `dulce-de-leche`.

3. **Foto `base`: el único archivo de `public/torta-negra/` que no es una foto de sirope.** El script
   lista `public/torta-negra/` y `principal-sirope-aplicado/` (sin entrar a `clasico`/`premium`) y
   espera exactamente una `MediaImage`. Si encuentra cero o más de una, se detiene y pide confirmar
   cuál es. Así no depende de cómo la nombre el equipo.

4. **Miniatura: la misma foto `base`, cargada en el campo `miniatura`.** El snippet ya la sirve a
   240 px con `image_url`, en vez de la url de 1000 px que usaría el respaldo. Las tarjetas recortan
   todas las miniaturas a la misma proporción, como con Dulce de leche.
   *Alternativa:* una miniatura propia recortada. Se puede cambiar después en el admin sin tocar
   nada más.

5. **Formato de url: CDN de Shopify Files con `&width=1000`.** `image.url` de la Admin API (ya trae
   `?v=`) más `&width=1000`, igual que Dulce de leche, para que no cambie la nitidez entre la foto con
   y sin sirope.

6. **Presentación:** `nombre` "Navidad" (es lo que ve el carrito: `Base: Navidad (Sabor especial)`),
   `subtitulo_opcion` "Sabor especial · Edición Navidad" (mismo separador que el texto por defecto),
   `tipo` "Sabor especial", `orden` 3 (después de Alegría y Dulce de leche).

7. **Dos escrituras: datos en Borrador, después publicar.** Primero un `metaobjectUpdate` con handle,
   campos y JSON, dejando la entrada en `DRAFT`. Después, con confirmación del usuario (la tienda es
   la live), otro `metaobjectUpdate` que solo cambia `capabilities.publishable.status` a `ACTIVE`.
   Las entradas en Borrador no llegan al storefront, por eso la verificación visual se hace al
   publicar; revertir es volver a `DRAFT`.

8. **Script en el scratchpad que valida antes de escribir.** Arma el JSON desde la API y falla si un
   id queda sin archivo, si sobra un archivo, si una url no responde 200 o si no hay `base`. Evita
   errores de tipeo y versiones `?v=` viejas.

## Risks / Trade-offs

- [El equipo sube la foto `base` con otro encuadre] → Al publicar se revisa que la burbuja "+1" quede
  pegada a la derecha del cono. Si no, se recalibra el `0.79` (sería otro change, en el tema).
- [Falta todavía Buenissimo White al momento de aplicar] → El script falla. Se puede seguir con 21
  fotos solo si el usuario lo acepta; ese sirope mostraría el cono de Navidad sin sirope (comportamiento
  especificado), nunca el clásico.
- [Si se reemplaza un archivo, cambia su `?v=`] → La url vieja sigue resolviendo en el CDN. Si se
  resube una foto, se vuelve a correr el script.
- [Un sirope nuevo en el metafield no tendrá foto de Navidad] → Muestra la `base`. Al sumar un sirope
  hay que subir su foto y agregarla al JSON de cada sabor.
- [Publicar cambia la tienda de inmediato] → Respaldo de la entrada antes de escribir, verificación en
  vivo justo después, rollback a `DRAFT`.

## Migration Plan

1. Respaldar la entrada `navidad` completa en el scratchpad.
2. Generar y validar el JSON; aplicar datos y handle con la entrada en `DRAFT`.
3. Con confirmación del usuario, publicar (`ACTIVE`) y verificar en hopeheladeria.com/products/barquillo.
4. Rollback: `status: DRAFT` oculta Navidad al instante; para deshacer los datos, restaurar el respaldo
   (handle `navidad`, sin producto, sin `imagenes_barquilla`).
