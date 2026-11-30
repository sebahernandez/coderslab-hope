import { DialogComponent, DialogCloseEvent } from '@theme/dialog';

const STORAGE_KEY = 'hope:modal-descuento';
const SUBMIT_TIMEOUT_MS = 10000;
const DAY_MS = 24 * 60 * 60 * 1000;
const PHONE_CHARS = /^[0-9+\s()-]+$/;

/**
 * Home discount modal. Opens after a configurable delay, remembers dismissals and
 * submissions in localStorage and POSTs the captured lead as JSON to a configurable endpoint.
 *
 * @typedef {object} Refs
 * @property {HTMLDialogElement} dialog – The dialog element.
 * @property {HTMLFormElement} form – The lead form.
 * @property {HTMLElement} formPanel – Panel wrapping the form, hidden after success.
 * @property {HTMLElement} success – Live region that receives the success message.
 * @property {HTMLElement} status – Alert region for submit errors.
 * @property {HTMLButtonElement} submit – The submit button.
 *
 * @extends DialogComponent
 */
class ModalDescuento extends DialogComponent {
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  #openTimer;

  /** @type {AbortController | undefined} */
  #lifecycle;

  /** @type {AbortController | undefined} */
  #request;

  #isSubmitting = false;

  #submitted = false;

  connectedCallback() {
    super.connectedCallback();

    this.#lifecycle = new AbortController();
    const { signal } = this.#lifecycle;

    this.addEventListener(DialogCloseEvent.eventName, this.#handleClose, { signal });

    const { form } = this.refs;
    if (form) {
      const today = this.#today();
      const birthday = form.elements.namedItem('birthday');
      if (birthday instanceof HTMLInputElement) birthday.max = today;
    }

    if (this.#isDesignMode) {
      document.addEventListener('shopify:section:select', this.#handleSectionSelect, { signal });
      document.addEventListener('shopify:section:deselect', this.#handleSectionDeselect, { signal });
      return;
    }

    if (!this.#endpoint || !this.#shouldShow()) return;

    const schedule = () => {
      this.#openTimer = setTimeout(() => this.showDialog(), this.#delay * 1000);
    };

    if (document.readyState === 'complete') {
      schedule();
    } else {
      window.addEventListener('load', schedule, { once: true, signal });
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();

    clearTimeout(this.#openTimer);
    this.#request?.abort();
    this.#lifecycle?.abort();
  }

  /**
   * Validates and submits the form.
   *
   * @param {SubmitEvent} event - The submit event.
   */
  async handleSubmit(event) {
    event.preventDefault();

    if (this.#isSubmitting) return;

    const { form } = this.refs;

    if (!this.#validate(form)) return;

    // Honeypot: pretend success without sending anything.
    const honeypot = form.elements.namedItem('company');
    if (honeypot instanceof HTMLInputElement && honeypot.value.trim() !== '') {
      this.#showSuccess();
      return;
    }

    const endpoint = this.#endpoint;
    if (!endpoint) {
      this.#showStatus(this.dataset.errorMessage ?? '');
      return;
    }

    this.#setSubmitting(true);
    this.#showStatus('');

    this.#request = new AbortController();
    const timeout = setTimeout(() => this.#request?.abort(), SUBMIT_TIMEOUT_MS);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.#buildPayload(form)),
        signal: this.#request.signal,
      });

      if (!response.ok) throw new Error(`Unexpected status ${response.status}`);

      this.#showSuccess();
    } catch {
      this.#showStatus(this.dataset.errorMessage ?? '');
    } finally {
      clearTimeout(timeout);
      this.#setSubmitting(false);
    }
  }

  /**
   * @param {HTMLFormElement} form
   */
  #buildPayload(form) {
    const data = new FormData(form);
    const text = (/** @type {string} */ name) => String(data.get(name) ?? '').trim();

    return {
      first_name: text('first_name'),
      last_name: text('last_name'),
      visitor_type: text('visitor_type'),
      birthday: text('birthday'),
      phone: text('phone'),
      email: text('email'),
      accepts_email_marketing: data.get('accepts_email_marketing') !== null,
      accepts_sms_marketing: data.get('accepts_sms_marketing') !== null,
      source: 'home-modal',
      shop: window.Shopify?.shop ?? window.location.hostname,
      submitted_at: new Date().toISOString(),
    };
  }

  /**
   * Validates every field, shows per-field messages and focuses the first invalid control.
   *
   * @param {HTMLFormElement} form
   * @returns {boolean}
   */
  #validate(form) {
    /** @type {HTMLElement | undefined} */
    let firstInvalid;

    const names = ['first_name', 'last_name', 'visitor_type', 'birthday', 'phone', 'email'];

    for (const name of names) {
      const controls = Array.from(form.querySelectorAll(`[name="${name}"]`)).filter(
        (el) => el instanceof HTMLInputElement
      );
      const first = controls[0];
      if (!first) continue;

      const message = this.#fieldError(name, controls);
      const errorEl = form.querySelector(`[data-error-for="${name}"]`);
      if (errorEl instanceof HTMLElement) {
        errorEl.textContent = message;
        errorEl.hidden = message === '';
      }

      // Radios expose the error on the fieldset; other fields on the input itself.
      const flagged = name === 'visitor_type' ? first.closest('fieldset') : first;
      if (flagged) {
        if (message) flagged.setAttribute('aria-invalid', 'true');
        else flagged.removeAttribute('aria-invalid');
      }

      if (message && !firstInvalid) firstInvalid = first;
    }

    firstInvalid?.focus();

    return !firstInvalid;
  }

  /**
   * @param {string} name
   * @param {HTMLInputElement[]} controls
   * @returns {string} The error message, or an empty string when valid.
   */
  #fieldError(name, controls) {
    const input = controls[0];
    if (!input) return '';
    const msg = this.dataset;

    if (name === 'visitor_type') {
      return controls.some((c) => c.checked) ? '' : (msg.msgRequired ?? '');
    }

    if (input.value.trim() === '') return msg.msgRequired ?? '';

    if (name === 'email') {
      return input.checkValidity() ? '' : (msg.msgEmail ?? '');
    }

    if (name === 'phone') {
      const digits = input.value.replace(/\D/g, '');
      const valid = PHONE_CHARS.test(input.value) && digits.length >= 7 && digits.length <= 15;
      return valid ? '' : (msg.msgPhone ?? '');
    }

    if (name === 'birthday') {
      return input.checkValidity() ? '' : (msg.msgDate ?? '');
    }

    return '';
  }

  /**
   * @param {boolean} value
   */
  #setSubmitting(value) {
    this.#isSubmitting = value;
    const { submit } = this.refs;
    const original = submit.dataset.label ?? submit.textContent ?? '';

    if (value) {
      submit.dataset.label = original;
      submit.textContent = this.dataset.sendingLabel ?? original;
    } else if (submit.dataset.label) {
      submit.textContent = submit.dataset.label;
    }

    submit.disabled = value;
    submit.setAttribute('aria-busy', String(value));
  }

  /**
   * @param {string} message
   */
  #showStatus(message) {
    const { status } = this.refs;
    status.textContent = message;
    status.hidden = message === '';
  }

  #showSuccess() {
    const { formPanel, success } = this.refs;

    this.#submitted = true;
    this.#writeStorage('submitted');

    formPanel.hidden = true;
    success.hidden = false;
    success.textContent = this.dataset.successMessage ?? '';
    success.focus();
  }

  #handleClose = () => {
    if (this.#isDesignMode || this.#submitted) return;

    this.#writeStorage('dismissed');
  };

  /**
   * @param {Event} event
   */
  #handleSectionSelect = (event) => {
    if (this.#isOwnSection(event)) this.showDialog();
  };

  /**
   * @param {Event} event
   */
  #handleSectionDeselect = (event) => {
    if (this.#isOwnSection(event)) this.closeDialog();
  };

  /**
   * @param {Event} event
   */
  #isOwnSection(event) {
    const detail = /** @type {CustomEvent<{ sectionId?: string }>} */ (event).detail;
    return detail?.sectionId === this.dataset.sectionId;
  }

  get #isDesignMode() {
    return Boolean(window.Shopify?.designMode);
  }

  /** @returns {string} The endpoint when it is a valid https URL, otherwise an empty string. */
  get #endpoint() {
    const value = (this.dataset.endpoint ?? '').trim();
    if (!value.startsWith('https://')) return '';

    try {
      return new URL(value).href;
    } catch {
      return '';
    }
  }

  get #delay() {
    const value = Number(this.dataset.delay);
    return Number.isFinite(value) && value >= 0 ? value : 0;
  }

  #today() {
    const now = new Date();
    const pad = (/** @type {number} */ n) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  }

  #shouldShow() {
    const stored = this.#readStorage();
    if (!stored) return true;
    if (stored.state === 'submitted') return false;

    if (stored.state === 'dismissed') {
      const days = Number(this.dataset.frequencyDays) || 0;
      return Date.now() - Number(stored.at) >= days * DAY_MS;
    }

    return true;
  }

  /** @returns {{ state?: string, at?: number } | null} */
  #readStorage() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  /**
   * @param {'dismissed' | 'submitted'} state
   */
  #writeStorage(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ state, at: Date.now() }));
    } catch {
      // Storage unavailable: the modal simply shows again next visit.
    }
  }
}

if (!customElements.get('modal-descuento')) customElements.define('modal-descuento', ModalDescuento);
