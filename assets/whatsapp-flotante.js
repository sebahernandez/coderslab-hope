import { Component } from '@theme/component';

const GREETING_KEY = 'hope:wa-float:greeting';
/** Must stay in sync with --wa-float-duration in sections/whatsapp-flotante.liquid. */
const TRANSITION_MS = 220;

/**
 * Floating WhatsApp widget. In `card` mode it turns the trigger link into a disclosure that opens a
 * non-modal chat card; in `direct` mode the trigger stays a plain link. Also schedules an optional
 * greeting bubble whose dismissal is remembered for the session.
 *
 * @typedef {object} Refs
 * @property {HTMLAnchorElement} trigger – The floating trigger link.
 * @property {HTMLElement} [card] – The chat card (card mode only).
 * @property {HTMLAnchorElement} [cta] – The "start chat" link inside the card.
 * @property {HTMLElement} [time] – Placeholder filled with the local time for the welcome bubble.
 * @property {HTMLElement} [greeting] – The greeting bubble.
 *
 * @extends {Component<Refs>}
 */
class WhatsappFlotante extends Component {
  requiredRefs = ['trigger'];

  /** @type {AbortController | undefined} */
  #lifecycle;

  /** @type {ReturnType<typeof setTimeout> | undefined} */
  #greetingTimer;

  /** @type {Map<HTMLElement, ReturnType<typeof setTimeout>>} */
  #hideTimers = new Map();

  connectedCallback() {
    super.connectedCallback();

    // Idempotent: a reconnect or editor re-render starts from a clean slate.
    this.#teardown();
    this.#lifecycle = new AbortController();
    const { signal } = this.#lifecycle;

    if (this.#isCardMode) {
      const { trigger, card } = this.refs;
      trigger.setAttribute('role', 'button');
      trigger.setAttribute('aria-expanded', String(this.isOpen));
      if (card) trigger.setAttribute('aria-controls', card.id);

      document.addEventListener('keydown', this.#handleDocumentKeydown, { signal });
      document.addEventListener('click', this.#handleDocumentClick, { signal });
      this.#fillTime();
    }

    this.#scheduleGreeting();
  }

  updatedCallback() {
    super.updatedCallback();
    this.#fillTime();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#teardown();
  }

  /** @returns {boolean} Whether the chat card is currently open. */
  get isOpen() {
    return this.classList.contains('wa-float--open');
  }

  get #isCardMode() {
    return this.dataset.openMode === 'card' && Boolean(this.refs.card);
  }

  /**
   * Trigger click: toggles the card instead of following the link (card mode only).
   * @param {Event} event
   */
  handleTrigger(event) {
    if (!this.#isCardMode) return;
    event.preventDefault();
    this.toggle();
  }

  /**
   * Space activates the trigger like a native button; Enter already fires a click on links.
   * @param {KeyboardEvent} event
   */
  handleTriggerKeydown(event) {
    if (!this.#isCardMode || event.key !== ' ') return;
    event.preventDefault();
    this.toggle();
  }

  /** Close button inside the card. */
  closeCard() {
    this.close({ restoreFocus: true });
  }

  /** Greeting text click: opens the card. */
  openFromGreeting() {
    this.open();
  }

  /**
   * Hides the greeting and remembers it for this session.
   */
  dismissGreeting() {
    this.#hideGreeting();
    this.#rememberGreetingDismissed();
  }

  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  open() {
    const { card, trigger, cta } = this.refs;
    if (!this.#isCardMode || !card || this.isOpen) return;

    this.#hideGreeting();
    this.#rememberGreetingDismissed();

    this.classList.add('wa-float--open');
    trigger.setAttribute('aria-expanded', 'true');
    this.#reveal(card);
    cta?.focus({ preventScroll: true });
  }

  /**
   * @param {{ restoreFocus?: boolean }} [options]
   */
  close({ restoreFocus = false } = {}) {
    const { card, trigger } = this.refs;
    if (!card || !this.isOpen) return;

    const focusInside = card.contains(document.activeElement);

    this.classList.remove('wa-float--open');
    trigger.setAttribute('aria-expanded', 'false');
    this.#conceal(card);

    if (restoreFocus || focusInside) trigger.focus({ preventScroll: true });
  }

  /** @param {KeyboardEvent} event */
  #handleDocumentKeydown = (event) => {
    if (event.key !== 'Escape' || !this.isOpen) return;
    this.close({ restoreFocus: true });
  };

  /** @param {MouseEvent} event */
  #handleDocumentClick = (event) => {
    if (!this.isOpen) return;
    if (event.composedPath().includes(this)) return;
    this.close();
  };

  #scheduleGreeting() {
    const { greeting } = this.refs;
    if (!greeting || this.dataset.greeting !== 'true' || this.#greetingDismissed()) return;

    const delay = Number(this.dataset.greetingDelay);
    const seconds = Number.isFinite(delay) && delay >= 0 ? delay : 4;

    this.#greetingTimer = setTimeout(() => {
      this.#greetingTimer = undefined;
      if (this.isOpen || this.#greetingDismissed()) return;
      this.#reveal(greeting);
    }, seconds * 1000);
  }

  #hideGreeting() {
    clearTimeout(this.#greetingTimer);
    this.#greetingTimer = undefined;

    const { greeting } = this.refs;
    if (greeting) this.#conceal(greeting);
  }

  #greetingDismissed() {
    try {
      return window.sessionStorage.getItem(GREETING_KEY) === '1';
    } catch {
      return false;
    }
  }

  #rememberGreetingDismissed() {
    try {
      window.sessionStorage.setItem(GREETING_KEY, '1');
    } catch {
      // Storage can be blocked (private mode); the greeting may simply reappear.
    }
  }

  #fillTime() {
    const { time } = this.refs;
    if (!time) return;

    try {
      const locale = document.documentElement.lang || undefined;
      time.textContent = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(new Date());
    } catch {
      time.textContent = '';
    }
  }

  get #prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /**
   * Unhides an element and runs its entry transition on the next frame.
   * @param {HTMLElement} element
   */
  #reveal(element) {
    this.#clearHideTimer(element);
    element.hidden = false;
    // Force a reflow so the transition runs from the hidden state.
    void element.offsetWidth;
    element.classList.add('is-visible');
  }

  /**
   * Runs the exit transition, then hides the element.
   * @param {HTMLElement} element
   */
  #conceal(element) {
    if (element.hidden) return;

    this.#clearHideTimer(element);
    element.classList.remove('is-visible');

    if (this.#prefersReducedMotion) {
      element.hidden = true;
      return;
    }

    this.#hideTimers.set(
      element,
      setTimeout(() => {
        this.#hideTimers.delete(element);
        element.hidden = true;
      }, TRANSITION_MS)
    );
  }

  /** @param {HTMLElement} element */
  #clearHideTimer(element) {
    const timer = this.#hideTimers.get(element);
    if (timer === undefined) return;

    clearTimeout(timer);
    this.#hideTimers.delete(element);
  }

  #teardown() {
    this.#lifecycle?.abort();
    this.#lifecycle = undefined;

    clearTimeout(this.#greetingTimer);
    this.#greetingTimer = undefined;

    for (const timer of this.#hideTimers.values()) clearTimeout(timer);
    this.#hideTimers.clear();
  }
}

if (!customElements.get('whatsapp-flotante')) customElements.define('whatsapp-flotante', WhatsappFlotante);
