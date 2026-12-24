/**
 * Contact form: Dutch validation messages after the visitor has touched a field,
 * one status line for screen readers, and a filled-in e-mail as the way out when
 * sending fails.
 */
type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const form = document.querySelector<HTMLFormElement>('#contact-form');
if (form) setup(form);

function setup(form: HTMLFormElement) {
  const byId = (id: string) => document.getElementById(id)!;
  const status = byId('contact-status');
  const failed = byId('contact-failed');
  const reason = byId('contact-failed-reason');
  const mailLink = byId('contact-mail') as HTMLAnchorElement;
  const sent = byId('contact-sent');
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const buttonLabel = button.querySelector('[data-label]') ?? button;
  const buttonText = buttonLabel.textContent;
  const fields = [...form.querySelectorAll<Field>('[data-error]')];

  // Our own messages replace the browser's, but only once this script runs.
  form.noValidate = true;
  let announcement = 0;

  /** Shows or hides the error of one field. Returns whether the field is valid. */
  function check(field: Field): boolean {
    const valid = field.checkValidity() && (!field.required || field.value.trim() !== '');
    const error = byId(field.dataset.error!);
    error.hidden = valid;
    const described = new Set((field.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean));
    if (valid) {
      described.delete(error.id);
      field.setAttribute('aria-invalid', 'false');
    } else {
      described.add(error.id);
      field.setAttribute('aria-invalid', 'true');
    }
    if (described.size) field.setAttribute('aria-describedby', [...described].join(' '));
    else field.removeAttribute('aria-describedby');
    return valid;
  }

  for (const field of fields) {
    // Without this, Firefox and Safari report an empty required field as invalid from the start.
    field.setAttribute('aria-invalid', 'false');
    // Not on blur alone: tabbing past an empty field is not a mistake yet.
    field.addEventListener('change', () => {
      const valid = check(field);
      // A moment later, so it doesn't talk over the name of the next field.
      clearTimeout(announcement);
      announcement = window.setTimeout(() => {
        status.textContent = valid ? '' : byId(field.dataset.error!).textContent!.trim();
      }, 700);
    });
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') check(field);
    });
  }

  function setBusy(busy: boolean) {
    button.setAttribute('aria-disabled', String(busy));
    buttonLabel.textContent = busy ? 'Bezig met versturen' : buttonText;
    if (busy) status.textContent = 'Uw bericht wordt verstuurd.';
  }

  function showFailure(text: string, data: Record<string, string>) {
    const body = `${data.message}\n\n${data.name}\n${data.phone}`.trim();
    mailLink.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(body)}`;
    reason.textContent = text;
    failed.hidden = false;
    status.textContent = `Uw bericht is niet verstuurd. ${text}`;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.getAttribute('aria-disabled') === 'true') return;
    clearTimeout(announcement);
    failed.hidden = true;
    status.textContent = '';

    const invalid = fields.filter((field) => !check(field));
    if (invalid.length) {
      status.textContent = invalid.length === 1 ? 'Controleer nog 1 veld.' : `Controleer nog ${invalid.length} velden.`;
      invalid[0].focus();
      return;
    }

    const values = new FormData(form);
    const data = Object.fromEntries(
      ['name', 'email', 'phone', 'subject', 'message', 'website'].map((key) => [key, String(values.get(key) ?? '')]),
    );
    const token = values.get('cf-turnstile-response');

    setBusy(true);
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(token ? { ...data, turnstileToken: String(token) } : data),
      });
      if (response.ok) {
        form.hidden = true;
        status.textContent = '';
        sent.hidden = false;
        sent.focus();
        return;
      }
      showFailure(
        response.status === 429
          ? 'U heeft het formulier kort na elkaar meerdere keren verstuurd. Wacht even en probeer het opnieuw.'
          : response.status === 403
            ? 'De controle tegen spam is niet gelukt. Laad de pagina opnieuw en probeer het nog eens.'
            : 'Er ging bij ons iets mis.',
        data,
      );
    } catch {
      showFailure('Er is geen verbinding. Controleer uw internet en probeer het opnieuw.', data);
    } finally {
      setBusy(false);
      // Turnstile tokens work once, so a second try needs a new one.
      (window as { turnstile?: { reset(): void } }).turnstile?.reset();
    }
  });
}
