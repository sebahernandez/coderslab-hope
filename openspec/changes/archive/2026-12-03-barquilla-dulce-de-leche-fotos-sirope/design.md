# Design

## Context

- El armador de la Barquilla lee `imagenes_barquilla` = `{ "base": url, "siropes": { idSirope: url } }`
  de la entrada del sabor del mes asociada al Barquillo (gid 15447288709372). Si un sirope no tiene
  url, muestra la foto `base` (ver `openspec/specs/sabor-del-mes/spec.md`).
- Valor actual de `dulce-de-leche-barquilla`:
  `{"base":"https://cdn.shopify.com/s/files/1/0755/1775/5644/files/Barquilla-dulce-de-leche.webp?v=1796148544&width=1000","siropes":{}}`.
- Las 22 fotos están en Shopify Files, carpetas `public/dulce-de-leche/principal-sirope-aplicado/clasicos`
  (Directory/47083713888508) y `.../premium` (Directory/47083715985660). Se nombran
  `barquilla-<sirope>.png`. Todas miden 1024×1536 (2:3).
- Se comparó `barquilla-nutella.png` con la foto `base`: el cono tiene el mismo encuadre y la misma
  silueta. La calibración de la burbuja "+1" (`0.79` del ancho) sigue sirviendo.

## Goals / Non-Goals

**Goals:**
- Que los 22 ids de sirope del metafield `custom.opciones_customizador` del Barquillo tengan su url
  en `siropes`, sin ids sobrantes.

**Non-Goals:**
- Cambiar las miniaturas de los siropes, la foto `base`, las fechas o el banner de la entrada.
- Cambiar las entradas `dulce-de-leche` (Helado) o `dulce-de-leche-mixo`.

## Decisions

1. **Mapa de ids de sirope a archivos.** Los nombres de los archivos no siempre coinciden con los
   ids. Este es el mapa final (prefijo `barquilla-`, extensión `.png`):

   | id de sirope | archivo |
   |---|---|
   | leche-condensada | leche-condensada |
   | sirope-de-fresa | sirope-de-fresa |
   | sirope-de-chocolate-negro | sirope-de-chocolate-negro |
   | arequipe | arequipe |
   | miel | miel |
   | nutella | nutella |
   | crema-pistacho-salado | crema-de-pistacho-salado |
   | crema-pistacho-dulce | crema-de-pistacho-dulce |
   | chocolate-blanco-crocante | chocolate-blanco-crocante |
   | crema-avellana-tostada | crema-de-avellana-tostada |
   | crema-parchita | crema-de-parchita |
   | crema-choco-avellana | crema-choco-avellana-con-trozos |
   | crema-mango-parchita | crema-de-mango-con-parchita |
   | buenissimo-blanco | buenissimo-white |
   | buenissimo-pistacchio | buenissimo-pistacchio |
   | crema-lotus | crema-lotus |
   | perfetina-arachide | perfetina-arachide |
   | variegato-amarena | variegato-amarena |
   | variegato-arancia | variegato-arancia |
   | variegato-gran-crocante | variegato-gran-croccante |
   | variegato-gran-nocciola | variegato-gran-nocciola |
   | variegato-tiramisu-italiano | variegato-tiramisu-italiano |

   Nota: `miel` está en la carpeta `premium` y también es premium en el metafield, así que coincide.

2. **Formato de url: CDN de Shopify Files con `&width=1000`.** Cada url es
   `https://cdn.shopify.com/s/files/1/0755/1775/5644/files/<archivo>.png?v=<versión>&width=1000`.
   Se arma con la `image.url` que devuelve la Admin API, que ya incluye `?v=`, y se le agrega
   `&width=1000`. Se usa el mismo ancho que la `base` para que no cambie la nitidez entre la foto sin
   sirope y la foto con sirope. Shopify sirve WebP/AVIF desde el PNG según el navegador.
   *Alternativa descartada:* subirlas a Cloudinary `v5ovpy2d` como las fotos de Alegría. Sería
   duplicar archivos que ya están en Files y el tema acepta cualquier url.

3. **Obtener las urls por la API, no escribirlas a mano.** Se consultan los dos directorios con la
   Admin API `--version unstable` (`node(id: Directory) { files { ... on MediaImage { image { url } } } }`).
   Un script (en el scratchpad) arma el JSON con el mapa de la decisión 1 y falla si algún id queda
   sin archivo o si sobra un archivo. Así no se cuelan errores de tipeo ni versiones `?v=` viejas.

4. **Una sola `metaobjectUpdate` con el JSON completo.** Se reescribe `imagenes_barquilla` con la
   `base` actual intacta y `siropes` lleno. Antes se guarda el valor actual en el scratchpad para
   poder restaurarlo.

## Risks / Trade-offs

- [Si un archivo de Files se reemplaza, cambia su `?v=`] → La url vieja sigue resolviendo en el CDN.
  Si se resube una foto, hay que volver a correr el script.
- [Un sirope nuevo en el metafield no tendrá foto de Dulce de leche] → El armador muestra la `base`
  (comportamiento especificado). Al sumar un sirope hay que subir su foto y agregarla al JSON.
- [Escribir sobre la entrada viva cambia la tienda de inmediato] → Respaldo del valor previo y
  verificación en hopeheladeria.com justo después. Para revertir, restaurar el respaldo con otra
  `metaobjectUpdate`.

## Migration Plan

1. Respaldar el valor actual de `imagenes_barquilla`.
2. Generar el JSON nuevo, validarlo y aplicarlo con `shopify store execute --allow-mutations`.
3. Verificar en vivo. Si algo falla, restaurar el respaldo.
