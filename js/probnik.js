// Próbnik materiałów — projekt pokazowy. Kolory pokoju zmienia sam CSS (:has), skrypt dodaje opis i losowanie.

/** Nazwy próbek w kolejności z formularza. Kolory są w css/style.css. */
export const PALETTES = {
  wall: { zielen: 'butelkowa zieleń', kobalt: 'kobalt', ochra: 'ochra', roz: 'pudrowy róż' },
  floor: { szachownica: 'szachownica czarno-biała', terakota: 'terakota i krem', zielen: 'zieleń i krem' },
  accent: { koral: 'koral', ochra: 'ochra', kobalt: 'kobalt' },
};

const GROUP_LABELS = { wall: 'Ściany', floor: 'Posadzka', accent: 'Akcent' };

/** Opis zestawu słowami, np. „Ściany: kobalt · Posadzka: … · Akcent: koral”. */
export function summarize(selection) {
  return Object.keys(GROUP_LABELS)
    .map((g) => `${GROUP_LABELS[g]}: ${PALETTES[g][selection[g]] ?? '—'}`)
    .join(' · ');
}

/** Bieżący wybór z formularza próbnika. */
export function readSelection(form) {
  const sel = {};
  for (const g of Object.keys(GROUP_LABELS)) {
    const checked = form.querySelector(`input[name="${g}"]:checked`);
    sel[g] = checked ? checked.value : '';
  }
  return sel;
}

export function initProbnik(root) {
  const form = root?.querySelector('[data-probnik-form]');
  if (!form) return;
  const out = root.querySelector('[data-probnik-summary]');
  const update = () => {
    const text = summarize(readSelection(form));
    if (out) out.textContent = text;
    root.dataset.summary = text;
  };
  form.addEventListener('change', update);
  form.addEventListener('submit', (e) => e.preventDefault());
  root.querySelector('[data-probnik-random]')?.addEventListener('click', () => {
    for (const g of Object.keys(GROUP_LABELS)) {
      const inputs = [...form.querySelectorAll(`input[name="${g}"]`)];
      inputs[Math.min(inputs.length - 1, Math.floor(Math.random() * inputs.length))].checked = true;
    }
    update();
  });
  update();
}
