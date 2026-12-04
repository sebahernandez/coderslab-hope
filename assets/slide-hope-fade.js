import { Component } from '@theme/component';

/** Minimum horizontal travel, in px, for a pointer drag to count as a swipe. */
const SWIPE_THRESHOLD = 40;

/**
 * @typedef {object} SlideHopeFadeRefs
 * @property {HTMLElement[]} slides - Stacked slide wrappers, in order.
 * @property {HTMLElement} slidesContainer - Grid container that holds the slides.
 * @property {HTMLElement[]} [dots] - Pagination buttons, one per slide.
 * @property {HTMLElement} [counter] - Element that shows the current slide number.
 * @property {HTMLButtonElement} [previous] - Previous arrow button.
 * @property {HTMLButtonElement} [next] - Next arrow button.
 * @property {HTMLButtonElement} [playToggle] - Pause/play button, only rendered with autoplay.
 */

/**
 * Crossfade carousel for the Slide Hope section.
 *
 * Slides are stacked in one grid cell; the component only moves the `data-active` marker
 * (plus `inert` / `aria-hidden`) and CSS performs the opacity transition.
 *
 * Attributes:
 * - `data-autoplay`: seconds between slides. Omitted when autoplay is disabled.
 * - `data-paused`: reflected when the visitor paused autoplay manually.
 *
 * @extends {Component<SlideHopeFadeRefs>}
 * @example
 * <slide-hope-fade data-autoplay="5">
 *   <div ref="slidesContainer"><div ref="slides[]" data-active></div><div ref="slides[]" inert></div></div>
 * </slide-hope-fade>
 */
class SlideHopeFade extends Component {
  requiredRefs = ['slides', 'slidesContainer'];

  /** @type {AbortController | undefined} */
  #abortController;

  /** @type {ReturnType<typeof setTimeout> | undefined} */
  #timer;

  #index = 0;

  #manualPaused = false;
  #hoverPaused = false;
  #focusPaused = false;
  #hiddenPaused = false;
  #editorPaused = false;

  /** @type {{ id: number, x: number, y: number } | null} */
  #drag = null;

  #suppressClick = false;

  connectedCallback() {
    super.connectedCallback();

    this.#abortController?.abort();
    this.#abortController = new AbortController();
    const { signal } = this.#abortController;

    this.addEventListener('pointerenter', this.#onPointerEnter, { signal });
    this.addEventListener('pointerleave', this.#onPointerLeave, { signal });
    this.addEventListener('focusin', this.#onFocusIn, { signal });
    this.addEventListener('focusout', this.#onFocusOut, { signal });
    this.addEventListener('keydown', this.#onKeyDown, { signal });
    this.addEventListener('pointerdown', this.#onPointerDown, { signal });
    this.addEventListener('dragstart', this.#onDragStart, { signal });
    this.addEventListener('click', this.#onClickCapture, { signal, capture: true });
    window.addEventListener('pointerup', this.#onPointerUp, { signal });
    window.addEventListener('pointercancel', this.#onPointerCancel, { signal });
    document.addEventListener('visibilitychange', this.#onVisibilityChange, { signal });
    document.addEventListener('shopify:block:select', this.#onBlockSelect, { signal });
    document.addEventListener('shopify:block:deselect', this.#onBlockDeselect, { signal });

    this.#hiddenPaused = document.hidden;
    this.#sync();
  }

  updatedCallback() {
    super.updatedCallback();
    this.#sync();
  }

  disconnectedCallback() {
    super.disconnectedCallback();

    this.#abortController?.abort();
    this.#abortController = undefined;
    this.#clearTimer();
  }

  /**
   * Shows the slide at `index`, wrapping around at both ends.
   * Also used declaratively by the pagination dots through `on:click="/select/N"`; in that
   * case the second argument is the click event, which counts as user initiated.
   *
   * @param {number} index - Target slide index (any integer; normalized in a loop).
   * @param {{ userInitiated?: boolean } | Event} [options]
   */
  select(index, options) {
    const count = this.#count;
    const numeric = Math.trunc(Number(index));

    if (count === 0 || Number.isNaN(numeric)) return;

    const userInitiated = options instanceof Event || Boolean(options?.userInitiated);
    const target = ((numeric % count) + count) % count;
    const slides = this.refs.slides;
    const outgoing = slides[this.#index];
    const hadFocus = userInitiated && outgoing?.contains(document.activeElement) && target !== this.#index;

    this.#apply(target);

    // Focus inside a slide that just became inert would be lost; keep it in the carousel.
    if (hadFocus) this.refs.slidesContainer.focus({ preventScroll: true });

    this.#schedule();
  }

  /**
   * Shows the next slide. Handler for `on:click="/next"`.
   */
  next() {
    this.select(this.#index + 1, { userInitiated: true });
  }

  /**
   * Shows the previous slide. Handler for `on:click="/previous"`.
   */
  previous() {
    this.select(this.#index - 1, { userInitiated: true });
  }

  /**
   * Pauses or resumes autoplay on behalf of the visitor. Handler for `on:click="/toggleAutoplay"`.
   * A manual pause takes priority over every automatic resume.
   */
  toggleAutoplay() {
    this.#manualPaused = !this.#manualPaused;
    this.#updateToggle();
    this.#schedule();
  }

  /** @returns {number} */
  get #count() {
    return this.refs.slides?.length ?? 0;
  }

  /** @returns {number} Seconds between slides, or 0 when autoplay is off. */
  get #speed() {
    const speed = Number(this.dataset.autoplay);
    return Number.isFinite(speed) && speed > 0 ? speed : 0;
  }

  /** @returns {boolean} */
  get #isPaused() {
    return (
      this.#manualPaused || this.#hoverPaused || this.#focusPaused || this.#hiddenPaused || this.#editorPaused
    );
  }

  /** @returns {boolean} */
  get #isRtl() {
    return getComputedStyle(this).direction === 'rtl';
  }

  /**
   * Re-reads the active index from the DOM (it may have been re-rendered by the Section
   * Rendering API), then refreshes the UI and restarts autoplay without stacking timers.
   */
  #sync() {
    const slides = this.refs.slides ?? [];
    const domIndex = slides.findIndex((slide) => slide.hasAttribute('data-active'));

    this.#apply(domIndex === -1 ? 0 : domIndex);
    this.#updateToggle();
    this.#schedule();
  }

  /**
   * Writes the active slide state to the DOM.
   *
   * @param {number} index - Already normalized index.
   */
  #apply(index) {
    const { slides, dots, counter } = this.refs;

    this.#index = index;

    slides.forEach((slide, i) => {
      const active = i === index;

      slide.toggleAttribute('data-active', active);
      slide.toggleAttribute('inert', !active);

      if (active) {
        slide.removeAttribute('aria-hidden');
      } else {
        slide.setAttribute('aria-hidden', 'true');
      }
    });

    dots?.forEach((dot, i) => dot.setAttribute('aria-current', i === index ? 'true' : 'false'));

    if (counter) counter.textContent = String(index + 1);
  }

  #updateToggle() {
    const { playToggle, slidesContainer } = this.refs;
    const autoplay = this.#speed > 0;

    this.toggleAttribute('data-paused', this.#manualPaused);

    if (playToggle) {
      const label = this.#manualPaused ? playToggle.dataset.labelPlay : playToggle.dataset.labelPause;
      if (label) playToggle.setAttribute('aria-label', label);
    }

    // Announce slide changes only when they are not driven by the autoplay timer.
    slidesContainer.setAttribute('aria-live', autoplay && !this.#manualPaused ? 'off' : 'polite');
  }

  #clearTimer() {
    if (this.#timer !== undefined) clearTimeout(this.#timer);
    this.#timer = undefined;
  }

  /** Restarts the single autoplay timer; called after every selection and pause change. */
  #schedule() {
    this.#clearTimer();

    const speed = this.#speed;
    if (!speed || this.#count < 2 || this.#isPaused || !this.isConnected) return;

    this.#timer = setTimeout(() => this.select(this.#index + 1, { userInitiated: false }), speed * 1000);
  }

  /**
   * @param {Node | null} node
   * @returns {boolean}
   */
  #inSlides(node) {
    return Boolean(node && this.refs.slidesContainer?.contains(node));
  }

  /** @param {PointerEvent} event */
  #onPointerEnter = (event) => {
    if (event.pointerType === 'touch') return;
    this.#hoverPaused = true;
    this.#schedule();
  };

  /** @param {PointerEvent} event */
  #onPointerLeave = (event) => {
    if (event.pointerType === 'touch') return;
    this.#hoverPaused = false;
    this.#schedule();
  };

  #onFocusIn = () => {
    this.#focusPaused = true;
    this.#schedule();
  };

  /** @param {FocusEvent} event */
  #onFocusOut = (event) => {
    if (event.relatedTarget instanceof Node && this.contains(event.relatedTarget)) return;
    this.#focusPaused = false;
    this.#schedule();
  };

  #onVisibilityChange = () => {
    this.#hiddenPaused = document.hidden;
    this.#schedule();
  };

  /** @param {KeyboardEvent} event */
  #onKeyDown = (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

    const forward = (event.key === 'ArrowRight') !== this.#isRtl;

    event.preventDefault();
    if (forward) this.next();
    else this.previous();
  };

  /** @param {PointerEvent} event */
  #onPointerDown = (event) => {
    if (!this.#inSlides(/** @type {Node | null} */ (event.target))) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    this.#drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  };

  /** @param {PointerEvent} event */
  #onPointerUp = (event) => {
    const drag = this.#drag;
    if (!drag || drag.id !== event.pointerId) return;

    this.#drag = null;

    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;

    if (Math.abs(dx) <= SWIPE_THRESHOLD || Math.abs(dx) <= Math.abs(dy)) return;

    // The click that follows a drag must not follow a link inside the slide.
    this.#suppressClick = true;
    setTimeout(() => (this.#suppressClick = false), 50);

    // Swiping toward the start edge reveals the next slide (left in LTR, right in RTL).
    const forward = this.#isRtl ? dx > 0 : dx < 0;

    if (forward) this.next();
    else this.previous();
  };

  #onPointerCancel = () => {
    this.#drag = null;
  };

  /** @param {Event} event */
  #onDragStart = (event) => {
    if (this.#inSlides(/** @type {Node | null} */ (event.target))) event.preventDefault();
  };

  /** @param {Event} event */
  #onClickCapture = (event) => {
    if (!this.#suppressClick) return;

    this.#suppressClick = false;

    if (this.#inSlides(/** @type {Node | null} */ (event.target))) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  /**
   * Theme editor: show the selected block's slide and hold autoplay while it is selected.
   *
   * @param {Event} event
   */
  #onBlockSelect = (event) => {
    const blockId = /** @type {CustomEvent} */ (event).detail?.blockId;
    const index = this.refs.slides.findIndex((slide) => slide.dataset.blockId === blockId);

    if (index === -1) return;

    this.#editorPaused = true;
    this.select(index);
  };

  /** @param {Event} event */
  #onBlockDeselect = (event) => {
    const blockId = /** @type {CustomEvent} */ (event).detail?.blockId;

    if (!this.refs.slides.some((slide) => slide.dataset.blockId === blockId)) return;

    this.#editorPaused = false;
    this.#schedule();
  };
}

if (!customElements.get('slide-hope-fade')) {
  customElements.define('slide-hope-fade', SlideHopeFade);
}
