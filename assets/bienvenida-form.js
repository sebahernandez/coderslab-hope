import { Component } from '@theme/component';

const SUBMIT_TIMEOUT_MS = 10000;
const PHONE_CHARS = /^[0-9+\s()-]+$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** @type {Record<string, string>} Radio values mapped to the labels the club endpoint expects. */
const VISITOR_TYPE_LABELS = { local: 'Local', tourist: 'Turista' };
const FIELD_NAMES = ['first_name', 'last_name', 'email', 'phone', 'visitor_type', 'birthday'];
/** Response statuses whose JSON `error`/`message` is safe to show to the visitor. */
const USER_FACING_STATUSES = [400, 409, 422];

/**
 * Welcome landing form. Validates the lead in the browser and POSTs it as JSON to the
 * Rosetta club endpoint configured in the section. Mirrors the contract of modal-descuento.js.
 *
 * @typedef {object} Refs
 * @property {HTMLFormElement} form – The lead form.
 * @property {HTMLElement} formPanel – Panel wrapping the heading and the form.
 * @property {HTMLElement} success – Success message, hidden until the club accepts the data.
 * @property {HTMLElement} status – Alert region for submit errors.
 * @property {HTMLButtonElement} submit – The submit button.
 *
 * @extends {Component<Refs>}
 */
class BienvenidaFormComponent extends Component {
  requiredRefs = ['form', 'formPanel', 'success', 'status', 'submit'];

  /** @type {AbortController | undefined} */
  #lifecycle;

  /** @type {AbortController | undefined} */
  #request;

  #isSubmitting = false;

  connectedCallback() {
    super.connectedCallback();

    this.#lifecycle?.abort();
    this.#lifecycle = new AbortController();
    const { signal } = this.#lifecycle;
    const { form } = this.refs;

    const birthday = form.elements.namedItem('birthday');
    if (birthday instanceof HTMLInputElement) birthday.max = this.#today();

    // Re-check a field as soon as the visitor corrects it, so stale errors disappear.
    form.addEventListener('input', this.#handleFieldEdit, { signal });
    form.addEventListener('change', this.#handleFieldEdit, { signal });
  }

  updatedCallback() {
    super.updatedCallback();

    const birthday = this.refs.form.elements.namedItem('birthday');
    if (birthday instanceof HTMLInputElement) birthday.max = this.#today();
  }

  disconnectedCallback() {
    this.#request?.abort();
    this.#lifecycle?.abort();

    super.disconnectedCallback();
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

    const request = new AbortController();
    this.#request = request;
    const timeout = setTimeout(() => request.abort(), SUBMIT_TIMEOUT_MS);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.#buildPayload(form)),
        signal: request.signal,
      });

      if (!response.ok) {
        const serverMessage = await this.#readServerError(response);
        this.#showStatus(serverMessage || (this.dataset.errorMessage ?? ''));
        return;
      }

      this.#showSuccess();
    } catch {
      // Network failure, timeout or abort: keep the entered data and show the generic error.
      if (this.isConnected) this.#showStatus(this.dataset.errorMessage ?? '');
    } finally {
      clearTimeout(timeout);
      if (this.#request === request) this.#request = undefined;
      this.#setSubmitting(false);
    }
  }

  /**
   * @param {HTMLFormElement} form
   */
  #buildPayload(form) {
    const data = new FormData(form);
    const text = (/** @type {string} */ name) => String(data.get(name) ?? '').trim();
    const visitorKey = this.dataset.fieldVisitorType ?? '';
    const birthdayKey = this.dataset.fieldBirthday ?? '';

    return {
      email: text('email'),
      firstName: text('first_name'),
      lastName: text('last_name'),
      phone: text('phone'),
      fields: {
        [visitorKey]: VISITOR_TYPE_LABELS[text('visitor_type')] ?? text('visitor_type'),
        [birthdayKey]: text('birthday'),
      },
      // The club requires a channel: true when either optional promotion channel is checked.
      consent: data.get('consent_whatsapp') !== null || data.get('consent_email') !== null,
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

    // Radios expose the invalid state on the fieldset; other fields on the input itself.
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

    const { form, status } = this.refs;
    const name = target.name;
    const flagged = name === 'visitor_type' ? target.closest('fieldset') : target;

    if (FIELD_NAMES.includes(name) && flagged?.getAttribute('aria-invalid') === 'true') {
      this.#validateField(form, name);
    }

    if (!status.hidden) this.#showStatus('');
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

    const value = input.value.trim();
    if (value === '') return msg.msgRequired ?? '';

    if (name === 'email') {
      return EMAIL_PATTERN.test(value) ? '' : (msg.msgEmail ?? '');
    }

    if (name === 'phone') {
      const digits = value.replace(/\D/g, '');
      const valid = PHONE_CHARS.test(value) && digits.length >= 7 && digits.length <= 15;
      return valid ? '' : (msg.msgPhone ?? '');
    }

    if (name === 'birthday') {
      // ISO dates compare correctly as strings; the native check also rejects unparsable values.
      const valid = input.checkValidity() && value <= this.#today();
      return valid ? '' : (msg.msgDate ?? '');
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
      submit.textContent = this.dataset.sendingLabel || original;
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
    if (message) {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      status.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }

  /** Replaces the form with the success message (unless the merchant keeps it) and focuses it. */
  #showSuccess() {
    const { formPanel, success } = this.refs;

    this.dataset.state = 'success';
    if (this.dataset.hideForm !== 'false') formPanel.hidden = true;
    success.hidden = false;
    success.focus();
  }

  /** @returns {string} The endpoint when it parses as an https URL, otherwise an empty string. */
  get #endpoint() {
    const value = (this.dataset.endpoint ?? '').trim();
    if (!value) return '';

    try {
      const url = new URL(value);
      return url.protocol === 'https:' ? url.href : '';
    } catch {
      return '';
    }
  }

  /** @returns {string} Today's local date as YYYY-MM-DD. */
  #today() {
    const now = new Date();
    const pad = (/** @type {number} */ n) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  }
}

if (!customElements.get('bienvenida-form-component')) {
  customElements.define('bienvenida-form-component', BienvenidaFormComponent);
}
