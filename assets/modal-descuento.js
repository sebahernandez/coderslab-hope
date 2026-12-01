import { DialogComponent, DialogCloseEvent } from '@theme/dialog';

const STORAGE_KEY = 'hope:modal-descuento';
const SUBMIT_TIMEOUT_MS = 10000;
const DAY_MS = 24 * 60 * 60 * 1000;
const PHONE_CHARS = /^[0-9+\s()-]+$/;
/** @type {Record<string, string>} Radio values mapped to the labels the endpoint expects. */
const VISITOR_TYPE_LABELS = { local: 'Local', tourist: 'Turista' };
const FIELD_NAMES = ['first_name', 'last_name', 'visitor_type', 'birthday', 'phone', 'email'];
/** Response statuses whose JSON `error`/`message` is safe to show to the visitor. */
const USER_FACING_STATUSES = [400, 409, 422];

/**
 * Home discount modal. Opens after a configurable delay, remembers dismissals and
 * submissions in localStorage and POSTs the captured lead as JSON to a configurable endpoint.
 *
 * @typedef {object} Refs
 * @property {HTMLDialogElement} dialog – The dialog element.
 * @property {HTMLFormElement} form – The lead form.
 * @property {HTMLElement} formPanel – Panel wrapping the form, hidden after success.
 * @property {HTMLElement} success – Live region that wraps the success content.
 * @property {HTMLElement} couponPanel – Success content shown when the endpoint returns a coupon.
 * @property {HTMLElement} couponCode – Element that displays the coupon code.
 * @property {HTMLButtonElement} copyButton – Copies the coupon code to the clipboard.
 * @property {HTMLElement} successMessage – Fallback success text when no coupon is returned.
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

  /** @type {ReturnType<typeof setTimeout> | undefined} */
  #copyTimer;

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

      // Re-check a field as soon as the visitor corrects it, so stale errors disappear.
      form.addEventListener('input', this.#handleFieldEdit, { signal });
      form.addEventListener('change', this.#handleFieldEdit, { signal });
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
    clearTimeout(this.#copyTimer);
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

      if (!response.ok) {
        const serverMessage = await this.#readServerError(response);
        this.#showStatus(serverMessage || (this.dataset.errorMessage ?? ''));
        return;
      }

      this.#showSuccess(await this.#readCouponCode(response));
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
      email: text('email'),
      firstName: text('first_name'),
      lastName: text('last_name'),
      phone: text('phone'),
      birthday: text('birthday'),
      fields: { local_o_turista: VISITOR_TYPE_LABELS[text('visitor_type')] ?? text('visitor_type') },
      emailConsent: data.get('accepts_email_marketing') !== null,
      smsConsent: data.get('accepts_sms_marketing') !== null,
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

    for (const name of FIELD_NAMES) {
      const first = this.#validateField(form, name);
      if (first && !firstInvalid) firstInvalid = first;
    }

    firstInvalid?.focus();

    return !firstInvalid;
  }

  /**
   * Validates one field and syncs its message and invalid state.
   *
   * @param {HTMLFormElement} form
   * @param {string} name
   * @returns {HTMLInputElement | undefined} The first control when the field is invalid.
   */
  #validateField(form, name) {
    const controls = Array.from(form.querySelectorAll(`[name="${name}"]`)).filter(
      (el) => el instanceof HTMLInputElement
    );
    const first = controls[0];
    if (!first) return undefined;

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

    return message ? first : undefined;
  }

  /**
   * Re-validates an edited field only when it is already showing an error, so the visitor is
   * not interrupted while typing for the first time. Also clears a stale submit error.
   * @param {Event} event
   */
  #handleFieldEdit = (event) => {
    const { target } = event;
    if (!(target instanceof HTMLInputElement)) return;

    const { form } = this.refs;
    const name = target.name;
    const flagged = name === 'visitor_type' ? target.closest('fieldset') : target;

    if (FIELD_NAMES.includes(name) && flagged?.getAttribute('aria-invalid') === 'true') {
      this.#validateField(form, name);
    }

    if (!this.refs.status.hidden) this.#showStatus('');
  };

  /**
   * Reads a visitor-facing message from a 4xx JSON body (`error` or `message`). Server errors,
   * authorization failures and unparsable bodies return '' so the generic message is used.
   * @param {Response} response
   * @returns {Promise<string>}
   */
  async #readServerError(response) {
    if (!USER_FACING_STATUSES.includes(response.status)) return '';

    try {
      const data = await response.json();
      const message = data?.error ?? data?.message;
      return typeof message === 'string' ? message.trim() : '';
    } catch {
      return '';
    }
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
    // On small screens the form scrolls; bring the alert into view so it is not missed.
    if (message) status.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  /**
   * Reads `couponCode` from a JSON response body. A missing or unparsable body is not an error:
   * the submission succeeded, so the fallback success message is shown instead.
   * @param {Response} response
   * @returns {Promise<string>}
   */
  async #readCouponCode(response) {
    try {
      const data = await response.json();
      return typeof data?.couponCode === 'string' ? data.couponCode.trim() : '';
    } catch {
      return '';
    }
  }

  /**
   * @param {string} [couponCode]
   */
  #showSuccess(couponCode = '') {
    const { formPanel, success, couponPanel, couponCode: codeEl, successMessage } = this.refs;

    this.#submitted = true;
    this.#writeStorage('submitted');

    formPanel.hidden = true;
    success.hidden = false;

    if (couponCode) {
      codeEl.textContent = couponCode;
      couponPanel.hidden = false;
      successMessage.hidden = true;
    } else {
      successMessage.textContent = this.dataset.successMessage ?? '';
      successMessage.hidden = false;
      couponPanel.hidden = true;
    }

    success.focus();
  }

  /**
   * Copies the coupon code. If the Clipboard API is unavailable or denied, selects the code so
   * the visitor can copy it manually.
   */
  async handleCopy() {
    const { couponCode, copyButton } = this.refs;
    const code = couponCode.textContent?.trim() ?? '';
    if (!code) return;

    try {
      await navigator.clipboard.writeText(code);
      copyButton.textContent = copyButton.dataset.copiedLabel ?? '';
      clearTimeout(this.#copyTimer);
      this.#copyTimer = setTimeout(() => {
        copyButton.textContent = copyButton.dataset.copyLabel ?? '';
      }, 2000);
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(couponCode);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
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
