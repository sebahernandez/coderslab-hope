/**
 * hope-customizer-v2.js — Configurador Hope V2 ("Crea tu helado")
 *
 * Reglas de negocio (Helado Hope / Mixo Hope) — modelo HÍBRIDO:
 *  - Tamaño: Pequeño/Mediano/Grande = precio base, variante nativa.
 *  - Toppings/siropes BÁSICOS (no premium): los primeros 2 toppings + 1 sirope van
 *    INCLUIDOS; cada BÁSICO adicional cuesta $1.00 (EXTRA_UNIT_CENTS). Sin límite UI.
 *  - Toppings/siropes PREMIUM (data-premium): NUNCA cuentan como incluidos; cada uno
 *    cuesta un precio plano PREMIUM_CENTS ($1.50).
 *
 * Cobro (tienda no-Plus, sin Functions):
 *  - Los BÁSICOS pagados van BAKEADOS en la variante del helado
 *    (Tamaño × "Toppings extra" 0..MAX_EXTRA_TOPPINGS, $1 c/u). 1 línea nativa.
 *  - Los PREMIUM van en una 2ª línea add-on ("Extras personalizados",
 *    EXTRAS_VARIANT_ID, qty = nº premium @ PREMIUM_CENTS), vinculada a la línea del
 *    helado con la property `_hope_ext` (cleanup/badge por toppings-customizer.js).
 *  - El desglose legible va como line item properties en la línea del helado.
 *
 * Vista previa: cada extra elegido es una burbuja "+1" sobre el helado. La burbuja es
 * un botón que quita ese extra (mismo resultado que deseleccionar su chip).
 * Con data-bubbles-side (Mixo Hope) las burbujas van al costado del helado, sin taparlo:
 * se mide la silueta opaca de la foto mostrada (canvas) y el CSS las apila en columnas a
 * la derecha y luego a la izquierda.
 *
 * Es idempotente y solo actúa sobre raíces [data-hopecfg-v2].
 */

(function () {
  "use strict";

  // Posiciones (en % del escenario) donde caen las burbujas sobre el helado.
  var BUBBLE_ANCHORS = [
    { top: 32, left: 31 },
    { top: 26, left: 62 },
    { top: 45, left: 48 },
    { top: 40, left: 71 },
    { top: 20, left: 50 },
    { top: 52, left: 34 },
  ];

  // Burbujas al costado (data-bubbles-side): cuántas caben por columna antes de pasar
  // al otro lado. El encuadre de cada foto se mide una vez y se guarda por URL.
  var SIDE_BUBBLES_PER_COLUMN = 3;
  var FULL_SILHOUETTE = { x0: 0, x1: 1, y0: 0, y1: 1 };
  var silhouetteCache = {};
  var silhouettePending = {};

  // Caja de los píxeles opacos de la imagen, en fracciones de su ancho/alto. Si la
  // imagen no permite leer píxeles (CORS) o falla, se usa la imagen completa.
  function measureSilhouette(url) {
    if (silhouettePending[url]) return silhouettePending[url];
    silhouettePending[url] = new Promise(function (resolve) {
      var img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = function () {
        try {
          var scale = Math.min(1, 240 / Math.max(img.naturalWidth, img.naturalHeight));
          var w = Math.max(1, Math.round(img.naturalWidth * scale));
          var h = Math.max(1, Math.round(img.naturalHeight * scale));
          var canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          var data = ctx.getImageData(0, 0, w, h).data;
          var minX = w, maxX = -1, minY = h, maxY = -1;
          for (var y = 0; y < h; y++) {
            for (var x = 0; x < w; x++) {
              if (data[(y * w + x) * 4 + 3] > 40) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
              }
            }
          }
          resolve(maxX < 0 ? FULL_SILHOUETTE : { x0: minX / w, x1: (maxX + 1) / w, y0: minY / h, y1: (maxY + 1) / h });
        } catch (e) {
          resolve(FULL_SILHOUETTE);
        }
      };
      img.onerror = function () { resolve(FULL_SILHOUETTE); };
      img.src = url;
    }).then(function (box) {
      silhouetteCache[url] = box;
      return box;
    });
    return silhouettePending[url];
  }

  function initConfigurator(root) {
    if (root.dataset.hopecfgV2Init === "true") return;
    root.dataset.hopecfgV2Init = "true";

    var $ = function (s) { return root.querySelector(s); };
    var $$ = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };

    // ---- Datos de producto/variantes inyectados por Liquid ----
    var PRODUCTS = {};
    try {
      var dataEl = root.querySelector("[data-hopecfg-products]");
      if (dataEl) PRODUCTS = JSON.parse(dataEl.textContent || "{}");
    } catch (e) {
      PRODUCTS = {};
    }

    var CLOUD = root.dataset.cloudinaryAccount || "slealu5f";
    var FOLDER = root.dataset.cloudinaryFolder || "hope/catalog";
    var MONEY_FORMAT = root.dataset.moneyFormat || "${{amount}}";
    var BASE_ASSET = root.dataset.baseAsset || "hope-vanilla-cup-cutout-v1";

    // ---- Reglas de negocio (configurables por data-attr) ----
    var FREE_TOPPINGS = parseInt(root.dataset.freeToppings || "2", 10);      // toppings incluidos
    var EXTRA_UNIT_CENTS = parseInt(root.dataset.extraToppingCents || "100", 10); // c/extra pagado ($1.00)
    var FREE_SYRUPS = parseInt(root.dataset.freeSyrups || "1", 10);          // siropes incluidos
    // Máx. de extras pagados que soportan las variantes del helado. El costo de los
    // extras ($1 c/u) va BAKEADO en el precio de la variante (Tamaño × Toppings extra).
    var MAX_EXTRA_TOPPINGS = parseInt(root.dataset.maxExtraToppings || "20", 10);
    // Precio plano por item premium (topping o sirope) y variante del add-on que lo cobra.
    var PREMIUM_CENTS = parseInt(root.dataset.premiumCents || "150", 10);
    var EXTRAS_VARIANT_ID = parseInt(root.dataset.extrasVariantId || "0", 10) || null;
    var deliveryAvailability = { status: "loading", request: null, dismissed: false };
    var addingToCart = false;
    var availabilityDialog = $(".hope2__availability-modal");

    if (availabilityDialog) {
      var acceptAvailability = availabilityDialog.querySelector("[data-availability-accept]");
      if (acceptAvailability) {
        acceptAvailability.addEventListener("click", function () { availabilityDialog.close(); });
      }
      availabilityDialog.addEventListener("click", function (event) {
        if (event.target !== availabilityDialog) return;
        var bounds = availabilityDialog.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) {
          availabilityDialog.close();
        }
      });
      availabilityDialog.addEventListener("close", function () {
        if (deliveryAvailability.status === "blocked") deliveryAvailability.dismissed = true;
      });
    }

    function syncDeliveryAvailability() {
      if (deliveryAvailability.request) return deliveryAvailability.request;

      var notice = $(".hope2__delivery-notice span");
      var endpoint = root.dataset.deliveryAvailabilityUrl;
      var shopDomain = root.dataset.shopDomain;
      var url;

      try {
        if (!endpoint || !shopDomain) throw new Error("Falta la configuración de disponibilidad");
        url = new URL(endpoint, window.location.origin);
        url.searchParams.set("shopDomain", shopDomain);
      } catch (error) {
        deliveryAvailability.status = "error";
        if (notice) notice.textContent = "No pudimos verificar la disponibilidad. Intenta más tarde.";
        updatePrice();
        return Promise.resolve();
      }

      deliveryAvailability.request = fetch(url.toString(), { cache: "no-store", credentials: "omit" })
        .then(function (response) {
          if (!response.ok) throw new Error("Disponibilidad: " + response.status);
          return response.json();
        })
        .then(function (result) {
          if (typeof result.shippingEnabled !== "boolean" || typeof result.pickupEnabled !== "boolean") {
            throw new Error("Respuesta de disponibilidad inválida");
          }

          var shipping = result.shippingEnabled;
          var pickup = result.pickupEnabled;
          var blocked = !shipping && !pickup;
          deliveryAvailability.status = blocked ? "blocked" : "available";

          if (notice) {
            notice.textContent = shipping && pickup
              ? "Disponible para delivery y compra presencial"
              : shipping
                ? "Disponible solo para delivery"
                : pickup
                  ? "Disponible solo para compra presencial"
                  : "Delivery y compra presencial no disponibles";
          }

          root.classList.toggle("is-delivery-unavailable", blocked);
          if (blocked) {
            if (availabilityDialog && !availabilityDialog.open && !deliveryAvailability.dismissed) {
              availabilityDialog.showModal();
            }
          } else {
            if (availabilityDialog && availabilityDialog.open) availabilityDialog.close();
            deliveryAvailability.dismissed = false;
          }
          updatePrice();
        })
        .catch(function (error) {
          if (deliveryAvailability.status === "loading") deliveryAvailability.status = "error";
          if (notice) notice.textContent = "No pudimos verificar la disponibilidad. Reintentaremos pronto.";
          updatePrice();
          console.error("hope-delivery-availability", error);
        })
        .then(function () { deliveryAvailability.request = null; });

      return deliveryAvailability.request;
    }

    function catalogUrl(asset, width) {
      width = width || 1000;
      var needsBg = asset.indexOf("2d-") === 0 || asset === "hope-mixo-fixed-default-v1";
      var t = needsBg ? "e_background_removal/f_auto,q_auto,w_" + width : "f_auto,q_auto,w_" + width;
      return "https://res.cloudinary.com/" + CLOUD + "/image/upload/" + t + "/" + FOLDER + "/" + asset;
    }

    function formatMoney(cents) {
      var placeholder = /\{\{\s*(\w+)\s*\}\}/;
      function fmt(number, precision, thousands, decimal) {
        precision = precision == null ? 2 : precision;
        thousands = thousands == null ? "," : thousands;
        decimal = decimal == null ? "." : decimal;
        if (isNaN(number) || number == null) return "0";
        number = (number / 100).toFixed(precision);
        var parts = number.split(".");
        var dollars = parts[0].replace(/(\d)(?=(\d\d\d)+(?!\d))/g, "$1" + thousands);
        var cents2 = parts[1] ? decimal + parts[1] : "";
        return dollars + cents2;
      }
      var match = MONEY_FORMAT.match(placeholder);
      var token = match ? match[1] : "amount";
      var value;
      switch (token) {
        case "amount_no_decimals": value = fmt(cents, 0); break;
        case "amount_with_comma_separator": value = fmt(cents, 2, ".", ","); break;
        case "amount_no_decimals_with_comma_separator": value = fmt(cents, 0, "."); break;
        case "amount_with_space_separator": value = fmt(cents, 2, " ", ","); break;
        case "amount_no_decimals_with_space_separator": value = fmt(cents, 0, " ", ""); break;
        case "amount_with_apostrophe_separator": value = fmt(cents, 2, "'", "."); break;
        default: value = fmt(cents, 2);
      }
      return MONEY_FORMAT.replace(placeholder, value);
    }

    // ---- Estado ----
    // Arreglos ordenados por orden de selección (para decidir cuáles van incluidos).
    var state = {
      size: "small",
      toppings: [], // estándar + premium (mismo pool); primeros FREE_TOPPINGS incluidos
      syrups: [],   // siropes; primeros FREE_SYRUPS incluidos
      lastKey: null,
      hasInteracted: false,
      base: "clasico",
    };

    var SIZE_NAME = { small: "Pequeño", medium: "Mediano", large: "Grande" };

    // Etiquetas del wizard móvil (paso a paso). Desktop las ignora (ver CSS).
    // El paso de base se renderiza siempre (bases permanentes + entradas activas).
    var STEP_KEYS = ["base", "size", "topping", "syrup"];
    var STEP_NAMES = { base: "Elige la base", size: "Elige tu tamaño", topping: "Elige tus toppings", syrup: "Elige tu sirope" };
    var STEP_LABELS = STEP_KEYS.map(function (k) { return STEP_NAMES[k]; });
    // Texto del botón de avanzar: nombra lo que se elige en el paso al que lleva.
    // Corto a propósito: comparte el ancho con "Atrás" y no puede partir de línea.
    var STEP_NEXT_NAMES = { size: "Elegir tamaño", topping: "Elegir toppings", syrup: "Elegir sirope" };

    // ---- Base del helado ----
    // state.base guarda el data-id de la tarjeta elegida; vista previa, insignia, banner y
    // property `Base` se leen de esa tarjeta (data-*), sin conocer los ids de antemano.
    function baseCards() { return $$("[data-group='base'] .hope2__base-choice"); }
    function selectedBaseEl() {
      var cards = baseCards();
      for (var i = 0; i < cards.length; i++) {
        if (cards[i].dataset.id === state.base) return cards[i];
      }
      // La opción elegida ya no existe (p. ej. re-render del editor): vuelve a la clásica.
      for (var j = 0; j < cards.length; j++) {
        if (cards[j].dataset.id === "clasico") return cards[j];
      }
      return null;
    }
    function cupSrc() {
      var card = selectedBaseEl();
      if (card) {
        if (card.dataset.cupAsset) return catalogUrl(card.dataset.cupAsset);
        if (card.dataset.cupUrl) return card.dataset.cupUrl;
      }
      return catalogUrl(BASE_ASSET);
    }
    // Muestra el banner de la base elegida; sin banner propio, el inicial (el primero sin `hidden`
    // en el HTML, guardado en data-initial la primera vez).
    function syncBaseBanners() {
      var banners = $$("[data-base-banner]");
      if (!banners.length) return;
      var initial = root.dataset.baseBannerInitial;
      if (initial === undefined) {
        var first = banners.filter(function (b) { return !b.hidden; })[0] || banners[0];
        initial = root.dataset.baseBannerInitial = first.dataset.baseBanner;
      }
      var card = selectedBaseEl();
      var wanted = card && card.dataset.banner ? card.dataset.banner : initial;
      var found = banners.some(function (b) { return b.dataset.baseBanner === wanted; });
      if (!found) wanted = initial;
      banners.forEach(function (b) { b.hidden = b.dataset.baseBanner !== wanted; });
    }

    // ---- Clasificación básicos vs premium (conserva el orden de selección) ----
    function basicIds(group, arr) { return arr.filter(function (id) { return !isPremium(group, id); }); }
    function premiumIds(group, arr) { return arr.filter(function (id) { return isPremium(group, id); }); }
    function basicToppings() { return basicIds("topping", state.toppings); }
    function premiumToppings() { return premiumIds("topping", state.toppings); }
    function basicSyrups() { return basicIds("syrup", state.syrups); }
    function premiumSyrups() { return premiumIds("syrup", state.syrups); }

    // ---- Extras pagados ----
    // Solo los BÁSICOS ocupan lo incluido (2 top + 1 sirope) y van bakeados en la
    // variante ($1 c/u). Los PREMIUM nunca cuentan como incluidos y cuestan
    // PREMIUM_CENTS c/u vía la línea add-on.
    function paidBasicToppingCount() { return Math.max(0, basicToppings().length - FREE_TOPPINGS); }
    function paidBasicSyrupCount() { return Math.max(0, basicSyrups().length - FREE_SYRUPS); }
    // Conteo para elegir la variante (Tamaño × Toppings extra), topado a MAX_EXTRA_TOPPINGS.
    function variantExtraCount() { return Math.min(paidBasicToppingCount() + paidBasicSyrupCount(), MAX_EXTRA_TOPPINGS); }
    function premiumCount() { return premiumToppings().length + premiumSyrups().length; }
    function hasPaidExtras() { return variantExtraCount() > 0 || premiumCount() > 0; }

    // ---- Variante nativa (Tamaño × Toppings extra) = base + $1·nºextra ----
    function findVariant(sizeName, extraCount) {
      var p = PRODUCTS.helado;
      if (!p || !p.variants) return null;
      var target = String(extraCount);
      for (var i = 0; i < p.variants.length; i++) {
        var v = p.variants[i];
        if (v.option1 === sizeName && String(v.option2) === target) return v;
      }
      return null;
    }
    function findSizeVariant(sizeName) { return findVariant(sizeName, 0); }
    function variantForState() {
      return findVariant(SIZE_NAME[state.size] || state.size, variantExtraCount());
    }
    // Precio de la variante seleccionada (ya incluye TODOS los extras bakeados).
    function baseCents() {
      var v = variantForState();
      return v ? v.price : null;
    }

    // ---- Cálculo de extras (en centavos) ----
    function basicExtrasCents() { return variantExtraCount() * EXTRA_UNIT_CENTS; }
    function premiumExtrasCents() { return premiumCount() * PREMIUM_CENTS; }
    function extrasCents() { return basicExtrasCents() + premiumExtrasCents(); }
    function totalCents() {
      // Básicos ya bakeados en la variante; premium se suma (línea add-on).
      var b = baseCents();
      return b == null ? null : b + premiumExtrasCents();
    }

    // ---- Lectura de datos de los chips ----
    function readLabel(group, id) {
      var el = $("[data-group='" + group + "'] [data-id='" + id + "']");
      return el ? (el.dataset.label || id) : id;
    }
    function readEmoji(group, id) {
      var el = $("[data-group='" + group + "'] [data-id='" + id + "']");
      return el ? (el.dataset.emoji || "") : "";
    }
    function readImage(group, id) {
      var el = $("[data-group='" + group + "'] [data-id='" + id + "']");
      return el ? (el.dataset.image || "") : "";
    }
    function isPremium(group, id) {
      var el = $("[data-group='" + group + "'] [data-id='" + id + "']");
      return !!(el && el.dataset.premium === "true");
    }

    // ---- Validación: al menos 1 sirope (obligatorio, el incluido) ----
    function isValidSelection() { return state.syrups.length >= 1; }
    function missingMessage() {
      if (state.syrups.length < 1) return "elige 1 sirope";
      return "";
    }

    // ---- Lista ordenada de extras seleccionados (para burbujas/stack) ----
    function selectedExtras() {
      var out = [];
      state.toppings.forEach(function (id) { out.push({ key: "topping:" + id, group: "topping", id: id }); });
      state.syrups.forEach(function (id) { out.push({ key: "syrup:" + id, group: "syrup", id: id }); });
      return out;
    }

    // ---- Textos de las burbujas (traducidos por Liquid; __NAME__ = nombre del extra) ----
    var BUBBLE_REMOVE_LABEL = root.dataset.bubbleRemoveLabel || "Quitar __NAME__";
    var BUBBLE_REMOVED_LABEL = root.dataset.bubbleRemovedLabel || "Quitaste __NAME__";
    function bubbleText(template, name) { return template.split("__NAME__").join(name); }

    // Los nombres de los ingredientes vienen de datos de la tienda: se escapan antes
    // de concatenarlos en atributos HTML.
    function escapeAttr(value) {
      return String(value)
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    }

    // ---- Burbujas al costado: caja de la silueta en variables CSS de la capa ----
    // Copia en #hope-bubbles los bordes de la silueta tal como se ve (object-fit: contain
    // centrado, relativo al escenario); el CSS ubica las columnas a partir de ellos.
    var SIDE_BUBBLES = root.hasAttribute("data-bubbles-side");

    function placeSideBubbles() {
      if (!SIDE_BUBBLES) return;
      var layer = $("#hope-bubbles");
      var cup = $("#product-preview");
      var stage = cup ? cup.closest(".hopecfg__stage") : null;
      if (!layer || !stage || !cup.naturalWidth || !cup.naturalHeight) return;
      var s = stage.getBoundingClientRect();
      var c = cup.getBoundingClientRect();
      if (!c.width || !c.height) return;
      var scale = Math.min(c.width / cup.naturalWidth, c.height / cup.naturalHeight);
      var rw = cup.naturalWidth * scale;
      var rh = cup.naturalHeight * scale;
      var ox = c.left - s.left + (c.width - rw) / 2;
      var oy = c.top - s.top + (c.height - rh) / 2;
      var src = cup.currentSrc || cup.src;
      var box = silhouetteCache[src] || FULL_SILHOUETTE;
      layer.style.setProperty("--hope2-sil-left", (ox + rw * box.x0) + "px");
      layer.style.setProperty("--hope2-sil-right", (ox + rw * box.x1) + "px");
      layer.style.setProperty("--hope2-sil-top", (oy + rh * box.y0) + "px");
      layer.style.setProperty("--hope2-sil-height", (rh * (box.y1 - box.y0)) + "px");
      if (!silhouetteCache[src]) {
        measureSilhouette(src).then(function () {
          if ((cup.currentSrc || cup.src) === src) placeSideBubbles();
        });
      }
    }

    // ---- Render de burbujas flotantes sobre el helado ----
    // Cada burbuja es un botón que quita su extra (ver listener de #hope-bubbles).
    function renderBubbles() {
      var layer = $("#hope-bubbles");
      if (!layer) return;
      var extras = selectedExtras();
      placeSideBubbles();
      // Filas de la columna más alta: el CSS sube la columna si no entra en el escenario.
      if (SIDE_BUBBLES) layer.style.setProperty("--hope2-bubble-rows", String(Math.min(extras.length, SIDE_BUBBLES_PER_COLUMN)));
      layer.innerHTML = extras.slice(0, BUBBLE_ANCHORS.length).map(function (ex, i) {
        var anchor = BUBBLE_ANCHORS[i];
        // Al costado: columna derecha (filas 0..N-1) y luego izquierda; la posición la
        // calcula el CSS con --hope2-bubble-row.
        var position = SIDE_BUBBLES
          ? ' hope2__bubble--side-' + (i < SIDE_BUBBLES_PER_COLUMN ? "right" : "left") + '"' +
            ' style="--hope2-bubble-row:' + (i % SIDE_BUBBLES_PER_COLUMN) + '"'
          : '"' + ' style="top:' + anchor.top + "%;left:" + anchor.left + '%"';
        var label = readLabel(ex.group, ex.id);
        var emoji = readEmoji(ex.group, ex.id);
        var img = readImage(ex.group, ex.id);
        var isLast = ex.key === state.lastKey;
        var inner = img
          ? '<img class="hope2__bubble-img" src="' + escapeAttr(img) + '" alt="" loading="lazy">'
          : '<span class="hope2__bubble-emoji" aria-hidden="true">' + emoji + "</span>";
        return (
          '<button type="button" class="hope2__bubble' + (isLast ? " is-last" : "") + position +
          ' data-group="' + escapeAttr(ex.group) + '"' +
          ' data-id="' + escapeAttr(ex.id) + '"' +
          ' aria-label="' + escapeAttr(bubbleText(BUBBLE_REMOVE_LABEL, label)) + '">' +
          inner +
          '<span class="hope2__bubble-badge" aria-hidden="true">' +
          '<span class="hope2__bubble-badge-add">+1</span>' +
          '<span class="hope2__bubble-badge-remove">×</span>' +
          "</span>" +
          "</button>"
        );
      }).join("");
    }

    // ---- Render mini-stack ----
    function renderStack() {
      var extras = selectedExtras();
      var stack = $("#hope-stack");
      var label = $("#hope-extras-label");
      if (stack) {
        stack.innerHTML = extras.map(function (ex) {
          var img = readImage(ex.group, ex.id);
          var emoji = readEmoji(ex.group, ex.id);
          var lbl = readLabel(ex.group, ex.id);
          return img
            ? '<span title="' + lbl + '"><img src="' + img + '" alt="' + lbl + '"></span>'
            : '<span title="' + lbl + '">' + emoji + "</span>";
        }).join("");
      }
      if (label) {
        var n = extras.length;
        label.textContent = n
          ? n + " " + (n === 1 ? "extra añadido" : "extras añadidos")
          : "Aún sin extras";
      }
    }

    // ---- Marca de costo en los chips (Incluido / +$1.00) ----
    function setChipPrice(btn, text, extra) {
      var s = btn.querySelector(".hopecfg__chip-price");
      if (!s) {
        s = document.createElement("span");
        s.className = "hopecfg__chip-price";
        btn.appendChild(s);
      }
      s.textContent = text;
      s.classList.toggle("is-extra-cost", !!extra);
      s.classList.toggle("is-included", !extra && text === "Incluido");
    }

    function renderChipPrices() {
      // Premium → siempre "+$1.50". Básicos → primeros incluidos, resto "+$1.00"
      // (el índice se calcula SOLO entre básicos, para que premium no ocupe incluidos).
      var basicTop = basicToppings();
      $$("[data-group='topping'] .hopecfg__choice").forEach(function (b) {
        var id = b.dataset.id;
        if (state.toppings.indexOf(id) === -1) { setChipPrice(b, "", false); return; }
        if (isPremium("topping", id)) { setChipPrice(b, "+" + formatMoney(PREMIUM_CENTS), true); return; }
        var idx = basicTop.indexOf(id);
        if (idx < FREE_TOPPINGS) setChipPrice(b, "Incluido", false);
        else setChipPrice(b, "+" + formatMoney(EXTRA_UNIT_CENTS), true);
      });
      var basicSyr = basicSyrups();
      $$("[data-group='syrup'] .hopecfg__choice").forEach(function (b) {
        var id = b.dataset.id;
        if (state.syrups.indexOf(id) === -1) { setChipPrice(b, "", false); return; }
        if (isPremium("syrup", id)) { setChipPrice(b, "+" + formatMoney(PREMIUM_CENTS), true); return; }
        var idx = basicSyr.indexOf(id);
        if (idx < FREE_SYRUPS) setChipPrice(b, "Incluido", false);
        else setChipPrice(b, "+" + formatMoney(EXTRA_UNIT_CENTS), true);
      });
    }

    // ---- Aviso de costo adicional (regla UX) ----
    function renderWarning() {
      var warn = $("#topping-warning");
      if (warn) warn.hidden = !hasPaidExtras();
    }

    // ---- Precio y gating del botón ----
    function updatePrice() {
      var priceEl = $("#price");
      var total = totalCents();
      if (priceEl) priceEl.textContent = total == null ? "—" : formatMoney(total);

      $$("#size-options .hopecfg__choice").forEach(function (btn) {
        var v = findSizeVariant(SIZE_NAME[btn.dataset.id]);
        var sub = btn.querySelector("[data-size-price]");
        if (sub && v) {
          var formatted = formatMoney(v.price);
          if (sub.dataset.price === formatted) return;
          sub.dataset.price = formatted;
          var parts = formatted.match(/^(\D*)(\d[\d\s.,'’]*?)([.,]\d{2})?(\D*)$/);
          if (!parts) { sub.textContent = formatted; return; }
          sub.replaceChildren();
          ["currency", "integer", "fraction", "currency"].forEach(function (part, index) {
            if (!parts[index + 1]) return;
            var span = document.createElement("span");
            span.className = "hope2__size-price-" + part;
            span.textContent = parts[index + 1];
            sub.appendChild(span);
          });
        }
      });

      var countEl = $("[data-topping-count]");
      if (countEl) {
        var n = state.toppings.length;
        var conCosto = paidBasicToppingCount() + premiumToppings().length;
        countEl.textContent = conCosto > 0 ? n + " (" + conCosto + " con costo)" : n + "/" + FREE_TOPPINGS;
      }

      // Desglose de extras bajo el total.
      var breakEl = $("#extras-breakdown");
      if (breakEl) {
        var parts = [];
        if (basicExtrasCents() > 0) parts.push(formatMoney(basicExtrasCents()) + " en extras");
        if (premiumExtrasCents() > 0) parts.push(formatMoney(premiumExtrasCents()) + " en premium");
        breakEl.textContent = parts.length ? "Incluye " + parts.join(" + ") : "";
      }

      var buyBtn = $("#buy");
      var hintEl = $("#buy-hint");
      if (buyBtn) {
        var valid = isValidSelection();
        var hasVariant = !!variantForState();
        var ok = valid && hasVariant && !addingToCart;
        buyBtn.disabled = !ok;
        buyBtn.classList.toggle("is-disabled", !ok);
        if (hintEl) {
          var isMobile = window.matchMedia("(max-width: 1023px)").matches;
          var showMissing = isMobile ? currentStep() === 2 : state.hasInteracted;
          hintEl.textContent = valid
            ? (hasVariant ? "" : "Combinación no disponible")
            : (showMissing ? "Falta: " + missingMessage() : "");
        }
      }
    }

    // Controlador de la vista previa (HopePreview); null si el helper no cargó.
    var previewCtl = null;

    // ---- Render general ----
    function render() {
      var zoom = { small: 0.86, medium: 0.94, large: 1 };
      var cup = $("#product-preview");
      if (cup) {
        cup.style.transform = "scale(" + (zoom[state.size] || 1) + ")";
        var src = cupSrc();
        if (previewCtl) {
          previewCtl.show(src);
        } else if (cup.getAttribute("src") && cup.getAttribute("src") !== src) {
          cup.src = src;
        }
      }
      var baseCard = selectedBaseEl();
      if (baseCard) state.base = baseCard.dataset.id;
      baseCards().forEach(function (b) {
        b.classList.toggle("is-active", b.dataset.id === state.base);
        b.setAttribute("aria-pressed", String(b.dataset.id === state.base));
      });
      syncBaseBanners();

      $$("[data-group='size'] .hopecfg__choice").forEach(function (b) {
        b.classList.toggle("is-active", b.dataset.id === state.size);
        b.setAttribute("aria-pressed", String(b.dataset.id === state.size));
      });
      var basicTopR = basicToppings();
      $$("[data-group='topping'] .hopecfg__choice").forEach(function (b) {
        var id = b.dataset.id;
        var active = state.toppings.indexOf(id) !== -1;
        b.classList.toggle("is-active", active);
        var costs = active && (isPremium("topping", id) || basicTopR.indexOf(id) >= FREE_TOPPINGS);
        b.classList.toggle("is-extra-cost", costs);
      });
      var basicSyrR = basicSyrups();
      $$("[data-group='syrup'] .hopecfg__choice").forEach(function (b) {
        var id = b.dataset.id;
        var active = state.syrups.indexOf(id) !== -1;
        b.classList.toggle("is-active", active);
        var costs = active && (isPremium("syrup", id) || basicSyrR.indexOf(id) >= FREE_SYRUPS);
        b.classList.toggle("is-extra-cost", costs);
      });

      renderChipPrices();
      renderWarning();
      renderBubbles();
      renderStack();
      updatePrice();
    }

    // ---- Utilidad: alternar id en un arreglo ordenado ----
    function toggleInArray(arr, id) {
      var i = arr.indexOf(id);
      if (i === -1) { arr.push(id); return true; }
      arr.splice(i, 1); return false;
    }

    // ---- Eventos de selección ----
    var optionsRoot = $("#hope-options");
    if (optionsRoot) {
      optionsRoot.addEventListener("click", function (e) {
        var b = e.target.closest("button[data-id]");
        if (!b) return;
        var group = b.closest("fieldset").dataset.group;
        var id = b.dataset.id;
        if (group === "base") {
          // Selección única: pulsar la base activa la deja activa.
          state.base = id;
        } else if (group === "size") {
          state.size = id;
        } else if (group === "topping" || group === "syrup") {
          toggleExtra(group, id);
          return;
        }
        state.hasInteracted = true;
        render();
      });
    }

    // ---- Alternar un extra (topping o sirope): única ruta para chips y burbujas ----
    function extraList(group) {
      if (group === "topping") return state.toppings;
      if (group === "syrup") return state.syrups;
      return null;
    }
    function toggleExtra(group, id) {
      var list = extraList(group);
      if (!list) return;
      var key = group + ":" + id;
      var added = toggleInArray(list, id);
      state.lastKey = added ? key : (state.lastKey === key ? null : state.lastKey);
      state.hasInteracted = true;
      render();
    }
    // Quita un extra seleccionado; devuelve false (sin efecto) si no lo estaba.
    function removeExtra(group, id) {
      var list = extraList(group);
      if (!list || list.indexOf(id) === -1) return false;
      toggleExtra(group, id);
      return true;
    }

    // ---- Quitar un extra desde su burbuja ----
    // Listener delegado: renderBubbles() reemplaza las burbujas en cada render.
    var bubblesLayer = $("#hope-bubbles");
    if (bubblesLayer) {
      bubblesLayer.addEventListener("click", function (e) {
        var bubble = e.target.closest(".hope2__bubble");
        if (!bubble || !bubblesLayer.contains(bubble)) return;
        var group = bubble.dataset.group;
        var id = bubble.dataset.id;
        var index = Array.prototype.indexOf.call(bubblesLayer.querySelectorAll(".hope2__bubble"), bubble);
        var hadFocus = bubblesLayer.contains(document.activeElement);
        var name = readLabel(group, id);
        if (!removeExtra(group, id)) return;
        // El render destruyó la burbuja enfocada: el foco pasa a la que ocupa su lugar,
        // a la anterior, o a la capa si no queda ninguna.
        if (hadFocus) {
          var rest = bubblesLayer.querySelectorAll(".hope2__bubble");
          (rest[index] || rest[rest.length - 1] || bubblesLayer).focus();
        }
        showToast(bubbleText(BUBBLE_REMOVED_LABEL, name));
      });
    }

    var resetBtn = $("#reset-view");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        state.size = "small";
        state.base = "clasico";
        state.toppings = [];
        state.syrups = [];
        state.lastKey = null;
        state.hasInteracted = false;
        render();
      });
    }

    // ---- Wizard móvil (paso a paso) ----
    // Solo cambia `data-step`; el mostrar/ocultar por paso lo hace el CSS dentro
    // del media query móvil (en desktop este estado es inerte).
    function setStep(i) {
      var step = Math.max(0, Math.min(STEP_LABELS.length - 1, i));
      root.dataset.step = String(step);
      root.dataset.stepKey = STEP_KEYS[step];
      if (step === 0) root.dataset.stepFirst = ""; else delete root.dataset.stepFirst;
      if (step === STEP_KEYS.length - 1) root.dataset.stepLast = ""; else delete root.dataset.stepLast;
      var bar = $("[data-step-indicator]");
      if (bar) {
        bar.hidden = false;
        var nameEl = bar.querySelector("[data-step-name]");
        bar.firstChild.textContent = "Paso " + (step + 1) + " de " + STEP_LABELS.length + " · ";
        if (nameEl) nameEl.textContent = STEP_LABELS[step];
        // Reinicia la animación del indicador para que también entre suave en cada
        // paso (el elemento no cambia de display; forzamos un instance nuevo con el
        // valor explícito). En desktop los keyframes no existen → sin efecto.
        var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!reduce) {
          bar.style.animation = "none";
          void bar.offsetWidth; // reflow
          bar.style.animation = "hope2-step-in 0.34s cubic-bezier(0.22, 0.75, 0.25, 1) both";
        }
      }
      var scroller = $(".hopecfg__config-scroll");
      if (scroller) scroller.scrollTop = 0;
      // Etiqueta del botón de avanzar: nombra lo que se elige en el paso siguiente,
      // en vez de un "Siguiente" genérico. No aplica en el último paso (el botón
      // queda oculto por CSS y no hay paso siguiente al que continuar).
      var nextLabel = stepNextBtn && stepNextBtn.querySelector(".hope2__nav-label");
      if (nextLabel && step < STEP_LABELS.length - 1) {
        nextLabel.textContent = STEP_NEXT_NAMES[STEP_KEYS[step + 1]];
      }
      updatePrice();
    }
    function currentStep() { return parseInt(root.dataset.step || "0", 10) || 0; }
    var stepNextBtn = $("[data-step-next]");
    if (stepNextBtn) stepNextBtn.addEventListener("click", function () { setStep(currentStep() + 1); });
    var stepPrevBtn = $("[data-step-prev]");
    if (stepPrevBtn) stepPrevBtn.addEventListener("click", function () { setStep(currentStep() - 1); });

    // ---- Carrito real ----
    var buyBtn = $("#buy");

    function showToast(msg, isError) {
      var toast = $("#toast");
      if (!toast) return;
      toast.textContent = msg;
      toast.classList.toggle("is-error", !!isError);
      toast.classList.add("is-visible");
      clearTimeout(toast._t);
      toast._t = setTimeout(function () { toast.classList.remove("is-visible"); }, 2200);
    }

    function buildMainProperties() {
      var props = {};
      var baseEl = selectedBaseEl();
      if (baseEl && baseEl.dataset.cartLabel) props["Base"] = baseEl.dataset.cartLabel;
      var bTop = basicToppings();
      var inclT = bTop.slice(0, FREE_TOPPINGS).map(function (id) { return readLabel("topping", id); });
      var addT = bTop.slice(FREE_TOPPINGS).map(function (id) { return readLabel("topping", id); });
      var premT = premiumToppings().map(function (id) { return readLabel("topping", id); });
      if (inclT.length) props["Toppings incluidos"] = inclT.join(", ");
      if (addT.length) props["Toppings adicionales"] = addT.join(", ") + " (+" + formatMoney(addT.length * EXTRA_UNIT_CENTS) + ")";
      if (premT.length) props["Toppings premium"] = premT.join(", ") + " (+" + formatMoney(premT.length * PREMIUM_CENTS) + ")";

      var bSyr = basicSyrups();
      var inclS = bSyr.slice(0, FREE_SYRUPS).map(function (id) { return readLabel("syrup", id); });
      var addS = bSyr.slice(FREE_SYRUPS).map(function (id) { return readLabel("syrup", id); });
      var premS = premiumSyrups().map(function (id) { return readLabel("syrup", id); });
      if (inclS.length) props["Sirope incluido"] = inclS.join(", ");
      if (addS.length) props["Siropes adicionales"] = addS.join(", ") + " (+" + formatMoney(addS.length * EXTRA_UNIT_CENTS) + ")";
      if (premS.length) props["Siropes premium"] = premS.join(", ") + " (+" + formatMoney(premS.length * PREMIUM_CENTS) + ")";
      return props;
    }

    function flyToCart() {
      var preview = $("#product-preview");
      var cartIcon = document.querySelector(".header-actions__cart-icon");
      if (!preview || !cartIcon || !buyBtn) return;
      var sourceRect = buyBtn.getBoundingClientRect();
      var destRect = cartIcon.getBoundingClientRect();
      var size = 56;
      var fly = document.createElement("div");
      fly.className = "hopecfg-fly";
      fly.style.backgroundImage = "url(" + preview.src + ")";
      fly.style.width = size + "px";
      fly.style.height = size + "px";
      document.body.appendChild(fly);
      var start = { x: sourceRect.left + sourceRect.width / 2 - size / 2, y: sourceRect.top + sourceRect.height / 2 - size / 2 };
      var end = { x: destRect.left + destRect.width / 2 - size / 2, y: destRect.top + destRect.height / 2 - size / 2 };
      var c1 = { x: start.x, y: start.y - 200 };
      var c2 = { x: end.x - 300, y: end.y - 100 };
      function bezier(t, p0, p1, p2, p3) {
        var cX = 3 * (p1.x - p0.x), bX = 3 * (p2.x - p1.x) - cX, aX = p3.x - p0.x - cX - bX;
        var cY = 3 * (p1.y - p0.y), bY = 3 * (p2.y - p1.y) - cY, aY = p3.y - p0.y - cY - bY;
        return { x: aX * t * t * t + bX * t * t + cX * t + p0.x, y: aY * t * t * t + bY * t * t + cY * t + p0.y };
      }
      var startTime = null;
      var duration = 600;
      fly.style.transform = "translate(" + start.x + "px," + start.y + "px)";
      fly.style.opacity = "1";
      function step(now) {
        if (!startTime) startTime = now;
        var progress = Math.min((now - startTime) / duration, 1);
        var pos = bezier(progress, start, c1, c2, end);
        var scale = 1 - progress * 0.5;
        fly.style.transform = "translate(" + pos.x + "px," + pos.y + "px) scale(" + scale + ")";
        if (progress < 1) requestAnimationFrame(step);
        else { fly.style.opacity = "0"; setTimeout(function () { fly.remove(); }, 200); }
      }
      requestAnimationFrame(step);
    }

    function cartSectionIds() {
      var ids = [];
      document.querySelectorAll("cart-items-component[data-section-id]").forEach(function (el) {
        var id = el.dataset.sectionId;
        if (id && ids.indexOf(id) === -1) ids.push(id);
      });
      return ids;
    }

    if (buyBtn) {
      buyBtn.addEventListener("click", function () {
        if (addingToCart) return;
        if (!isValidSelection()) { showToast("Falta: " + missingMessage(), true); return; }
        var variant = variantForState();
        if (!variant) { showToast("Este producto aún no está vinculado. Configúralo en el tema.", true); return; }
        if (variant.available === false) { showToast("Sin stock para esta opción.", true); return; }

        var product = PRODUCTS.helado || null;

        // Línea del helado (básicos ya bakeados en la variante). Si hay premium,
        // se añade una 2ª línea add-on ("Extras personalizados", qty = nº premium
        // @ PREMIUM_CENTS), vinculada por `_hope_ext` (cleanup/badge en
        // toppings-customizer.js). Si no hay premium, 1 sola línea nativa.
        var mainProps = buildMainProperties();
        var pCount = premiumCount();
        var items;
        if (pCount > 0 && EXTRAS_VARIANT_ID) {
          var groupId = "hope-" + Date.now() + "-" + Math.floor(Math.random() * 1e6);
          mainProps["_hope_ext"] = groupId;
          items = [
            { id: variant.id, quantity: 1, properties: mainProps },
            {
              id: EXTRAS_VARIANT_ID,
              quantity: pCount,
              properties: { "Para": (product && product.title) || "Helado Hope", "_hope_ext": groupId },
            },
          ];
        } else {
          items = [{ id: variant.id, quantity: 1, properties: mainProps }];
        }

        var routes = (window.Theme && window.Theme.routes) || {};
        var addUrl = routes.cart_add_url || "/cart/add.js";
        var payload = { items: items };
        var sectionIds = cartSectionIds();
        if (sectionIds.length) {
          payload.sections = sectionIds.join(",");
          payload.sections_url = window.location.pathname;
        }

        addingToCart = true;
        buyBtn.disabled = true;
        flyToCart();

        fetch(addUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        })
          .then(function (r) { return r.json().then(function (json) { return { ok: r.ok, json: json }; }); })
          .then(function (res) {
            if (!res.ok || (res.json && res.json.status)) {
              var msg = (res.json && (res.json.description || res.json.message)) || "No se pudo añadir al carrito.";
              showToast(msg, true);
              return;
            }
            document.dispatchEvent(new CustomEvent("cart:update", {
              bubbles: true,
              detail: {
                resource: res.json,
                sourceId: root.id || "hopecfg-v2",
                data: {
                  source: "product-form-component",
                  productId: product ? String(product.id) : undefined,
                  itemCount: 1,
                  sections: res.json.sections,
                },
              },
            }));
            showToast("¡Tu selección fue añadida! ✨", false);
            var drawer = document.querySelector("cart-drawer-component");
            if (drawer && typeof drawer.open === "function") drawer.open();
          })
          .catch(function () { showToast("No se pudo añadir al carrito. Inténtalo de nuevo.", true); })
          .then(function () {
            addingToCart = false;
            updatePrice();
          });
      });
    }

    // ---- Arranque ----
    var cupEl = $("#product-preview");
    var cupResizeObserver = null;
    if (cupEl) {
      var stageEl = cupEl.closest(".hopecfg__stage");
      previewCtl = window.HopePreview && stageEl ? window.HopePreview.create(stageEl, cupEl) : null;
      if (previewCtl) {
        previewCtl.show(cupSrc());
      } else if (!cupEl.getAttribute("src")) {
        cupEl.src = cupSrc();
        cupEl.classList.add("is-loaded");
      } else {
        cupEl.classList.add("is-loaded");
      }
      if (SIDE_BUBBLES) {
        // La caja de la imagen cambia con el ancho de pantalla y con cada foto cargada.
        cupEl.addEventListener("load", placeSideBubbles);
        if (typeof ResizeObserver === "function") {
          cupResizeObserver = new ResizeObserver(function () {
            if (!root.isConnected) { cupResizeObserver.disconnect(); return; }
            placeSideBubbles();
          });
          cupResizeObserver.observe(cupEl);
        }
      }
    }
    render();
    setStep(0);
    syncDeliveryAvailability();

    function refreshAvailabilityIfVisible() {
      if (!root.isConnected) {
        clearInterval(availabilityInterval);
        document.removeEventListener("visibilitychange", refreshAvailabilityIfVisible);
        window.removeEventListener("focus", refreshAvailabilityIfVisible);
        document.removeEventListener("shopify:section:unload", onSectionUnload);
        return;
      }
      if (!document.hidden) syncDeliveryAvailability();
    }

    function onSectionUnload(event) {
      if (!event.target || !event.target.contains(root)) return;
      if (availabilityDialog && availabilityDialog.open) availabilityDialog.close();
      if (cupResizeObserver) cupResizeObserver.disconnect();
      clearInterval(availabilityInterval);
      document.removeEventListener("visibilitychange", refreshAvailabilityIfVisible);
      window.removeEventListener("focus", refreshAvailabilityIfVisible);
      document.removeEventListener("shopify:section:unload", onSectionUnload);
    }

    var availabilityInterval = window.setInterval(refreshAvailabilityIfVisible, 60000);
    document.addEventListener("visibilitychange", refreshAvailabilityIfVisible);
    window.addEventListener("focus", refreshAvailabilityIfVisible);
    document.addEventListener("shopify:section:unload", onSectionUnload);
  }

  function initAll() {
    Array.prototype.slice.call(document.querySelectorAll("[data-hopecfg-v2]")).forEach(initConfigurator);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
  document.addEventListener("shopify:section:load", initAll);
})();
