/** Zbiera błędy konsoli i nieobsłużone wyjątki strony. Wywołaj przed page.goto. */
function collectConsoleErrors(page) {
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(String(err)));
  return errors;
}

/** true, gdy dokument jest szerszy niż okno (poziome przewijanie). */
async function hasHorizontalOverflow(page) {
  return page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
  );
}

/** Przewija całą stronę krokami, żeby uruchomić animacje pojawiania się. */
async function scrollThrough(page) {
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.6;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 120));
    }
  });
}

/** Wypełnia cały konfigurator wyceny poprawnymi danymi (bez wysyłania kroku 3). */
async function fillQuote(page) {
  const form = page.locator('#quote');
  await form.getByLabel('Wykończenie wnętrz').check();
  await form.getByLabel('Mieszkanie').check();
  await form.locator('fieldset[data-step="1"] [data-next]').click();
  await form.getByLabel('Metraż (m²)').fill('54');
  await form.getByLabel('Do odświeżenia').check();
  await form.locator('fieldset[data-step="2"] [data-next]').click();
  await form.getByLabel('Kiedy chcesz zacząć?').selectOption('3m');
  await form.getByLabel('Imię').fill('Ola');
  await form.getByLabel('Telefon lub e-mail').fill('ola@example.com');
}

module.exports = { collectConsoleErrors, hasHorizontalOverflow, scrollThrough, fillQuote };
