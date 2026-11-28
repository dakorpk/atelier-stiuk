// Konfigurator wyceny — projekt pokazowy. Dane nie są nigdzie wysyłane ani zapisywane.

export const LABELS = {
  scope: { remont: 'Remonty', wykonczenie: 'Wykończenie wnętrz', poprawki: 'Poprawki', architektura: 'Architektura wnętrz' },
  place: { mieszkanie: 'Mieszkanie', dom: 'Dom', lokal: 'Lokal usługowy' },
  condition: { deweloperski: 'Stan deweloperski', odswiezenie: 'Do odświeżenia', remont: 'Do generalnego remontu' },
  start: { asap: 'Jak najszybciej', '3m': 'W ciągu 3 miesięcy', '6m': 'Za 3–6 miesięcy', 'nie-wiem': 'Jeszcze nie wiem' },
};

const AREA_RE = /^\d{1,4}([.,]\d{1,2})?$/;
const NAME_RE = /^[\p{L}][\p{L} '\-]*[\p{L}]$/u;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?\d{9,12}$/;
export const NOTES_MAX = 500;

/** Metraż jako liczba albo NaN. Przyjmuje przecinek dziesiętny. */
export function parseArea(raw) {
  const s = String(raw ?? '').trim();
  return AREA_RE.test(s) ? Number(s.replace(',', '.')) : NaN;
}

/**
 * Sprawdza jeden krok konfiguratora.
 * @returns {Record<string,string>} pusty obiekt = krok poprawny; klucz = pole, wartość = komunikat (w kolejności pól).
 */
export function validateStep(step, data) {
  const errors = {};
  if (step === 1) {
    const scope = Array.isArray(data.scope) ? data.scope : [];
    if (!scope.length || !scope.every((s) => s in LABELS.scope)) errors.scope = 'Zaznacz przynajmniej jeden rodzaj prac.';
    if (!(data.place in LABELS.place)) errors.place = 'Wybierz, gdzie mamy pracować.';
  }
  if (step === 2) {
    const area = parseArea(data.area);
    if (!(area >= 1 && area <= 2000)) errors.area = 'Podaj metraż od 1 do 2000 m², np. 54 albo 12,5.';
    if (!(data.condition in LABELS.condition)) errors.condition = 'Wybierz stan wnętrza.';
    if ((data.notes || '').length > NOTES_MAX) errors.notes = `Uwagi mogą mieć najwyżej ${NOTES_MAX} znaków.`;
  }
  if (step === 3) {
    if (!(data.start in LABELS.start)) errors.start = 'Wybierz, kiedy chcesz zacząć.';
    const name = (data.name || '').trim();
    if (name.length < 2 || !NAME_RE.test(name)) errors.name = 'Podaj imię (same litery).';
    const contact = (data.contact || '').trim();
    const phone = contact.replace(/[\s-]/g, '');
    if (!EMAIL_RE.test(contact) && !PHONE_RE.test(phone)) errors.contact = 'Podaj numer telefonu (9 cyfr) albo adres e-mail.';
  }
  return errors;
}

/** Numer karty projektu, np. „AS-26-5500” (rok + 4 cyfry). */
export function projectNumber(date, rand = Math.random) {
  return `AS-${String(date.getFullYear()).slice(2)}-${1000 + Math.floor(rand() * 9000)}`;
}

/** Odczyt danych formularza do zwykłego obiektu. */
export function readForm(form) {
  const fd = new FormData(form);
  return {
    scope: fd.getAll('scope').map(String),
    place: String(fd.get('place') ?? ''),
    area: String(fd.get('area') ?? ''),
    condition: String(fd.get('condition') ?? ''),
    notes: String(fd.get('notes') ?? ''),
    start: String(fd.get('start') ?? ''),
    name: String(fd.get('name') ?? ''),
    contact: String(fd.get('contact') ?? ''),
  };
}

export function initQuote(form, { card, progress, getPalette = () => '' } = {}) {
  if (!form) return;
  const steps = [...form.querySelectorAll('.qstep')];
  let current = 1;

  const inputsFor = (name) => [...form.querySelectorAll(`[name="${name}"]`)];

  function clearErrors(scopeEl) {
    scopeEl.querySelectorAll('[data-error]').forEach((p) => { p.textContent = ''; });
    scopeEl.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
  }

  function showErrors(stepEl, errors) {
    clearErrors(stepEl);
    let first = null;
    for (const [name, msg] of Object.entries(errors)) {
      const p = stepEl.querySelector(`[data-error="${name}"]`);
      if (p) p.textContent = msg;
      for (const el of inputsFor(name)) {
        el.setAttribute('aria-invalid', 'true');
        first ??= el;
      }
    }
    first?.focus();
  }

  function goTo(n) {
    steps.forEach((s, i) => { s.hidden = i !== n - 1; });
    current = n;
    progress?.setAttribute('aria-valuenow', String(n));
    progress?.setAttribute('aria-valuetext', `Krok ${n} z ${steps.length}`);
    if (progress) progress.dataset.step = String(n);
    steps[n - 1].querySelector('legend')?.focus();
  }

  /** Sprawdza bieżący krok. true = poprawny. */
  function check() {
    const errors = validateStep(current, readForm(form));
    if (Object.keys(errors).length) { showErrors(steps[current - 1], errors); return false; }
    clearErrors(steps[current - 1]);
    return true;
  }

  function fillCard(data) {
    if (!card) return;
    const set = (k, v) => { const el = card.querySelector(`[data-card="${k}"]`); if (el) el.textContent = v; };
    set('number', projectNumber(new Date()));
    set('scope', data.scope.map((s) => LABELS.scope[s]).join(', '));
    set('place', LABELS.place[data.place]);
    set('area', `${String(parseArea(data.area)).replace('.', ',')} m²`);
    set('condition', LABELS.condition[data.condition]);
    set('start', LABELS.start[data.start]);
    set('contact', `${data.name.trim()}, ${data.contact.trim()}`);
    set('palette', getPalette() || '—');
    const notes = data.notes.trim();
    set('notes', notes);
    const row = card.querySelector('[data-card-notes-row]');
    if (row) row.hidden = !notes;
  }

  form.addEventListener('click', (e) => {
    const t = /** @type {HTMLElement} */ (e.target);
    if (t.closest('[data-next]') && check()) goTo(current + 1);
    if (t.closest('[data-back]')) goTo(current - 1);
  });

  // Enter w polu wysyła formularz — na krokach 1–2 traktujemy to jak „Dalej” (z walidacją).
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!check()) return;
    if (current < steps.length) { goTo(current + 1); return; }
    fillCard(readForm(form));
    form.hidden = true;
    if (card) { card.hidden = false; card.focus(); }
  });

  card?.querySelector('[data-restart]')?.addEventListener('click', () => {
    form.reset();
    steps.forEach(clearErrors);
    card.hidden = true;
    form.hidden = false;
    goTo(1);
  });
}
