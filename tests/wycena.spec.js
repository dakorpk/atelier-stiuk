// @ts-check
const { test, expect } = require('@playwright/test');
const { fillQuote } = require('./helpers');

const validate = (page, step, data) =>
  page.evaluate(async ([s, d]) => (await import('/atelier-stiuk/js/wycena.js')).validateStep(s, d), [step, data]);

test.describe('wycena: logika', () => {
  test.beforeEach(async ({ page }) => { await page.goto('./'); });

  test('krok 1 wymaga zakresu prac i rodzaju miejsca', async ({ page }) => {
    expect(Object.keys(await validate(page, 1, { scope: [], place: '' }))).toEqual(['scope', 'place']);
    expect(await validate(page, 1, { scope: ['remont'], place: 'dom' })).toEqual({});
    expect(await validate(page, 1, { scope: ['cos-innego'], place: 'dom' })).toHaveProperty('scope');
  });

  test('krok 2: metraż 1–2000 m² i stan', async ({ page }) => {
    for (const area of ['', '0', '-5', 'abc', '2001', '12,5x', '0,4']) {
      expect(await validate(page, 2, { area, condition: 'deweloperski' })).toHaveProperty('area');
    }
    expect(await validate(page, 2, { area: '12,5', condition: 'deweloperski' })).toEqual({});
    expect(await validate(page, 2, { area: ' 54 ', condition: 'odswiezenie' })).toEqual({});
    expect(await validate(page, 2, { area: '54', condition: '' })).toHaveProperty('condition');
    expect(await validate(page, 2, { area: '54', condition: 'remont', notes: 'x'.repeat(501) })).toHaveProperty('notes');
  });

  test('krok 3: termin, imię i kontakt', async ({ page }) => {
    const ok = { start: 'asap', name: 'Ola', contact: '600 100 200' };
    expect(await validate(page, 3, ok)).toEqual({});
    expect(await validate(page, 3, { ...ok, contact: 'ola@example.com' })).toEqual({});
    expect(await validate(page, 3, { ...ok, name: 'Anna-Maria' })).toEqual({});
    expect(await validate(page, 3, { ...ok, start: '' })).toHaveProperty('start');
    expect(await validate(page, 3, { ...ok, name: '1' })).toHaveProperty('name');
    expect(await validate(page, 3, { ...ok, name: '   ' })).toHaveProperty('name');
    expect(await validate(page, 3, { ...ok, contact: '123' })).toHaveProperty('contact');
  });

  test('numer projektu ma format AS-RR-NNNN', async ({ page }) => {
    const n = await page.evaluate(async () =>
      (await import('/atelier-stiuk/js/wycena.js')).projectNumber(new Date(2026, 10, 28), () => 0.5));
    expect(n).toBe('AS-26-5500');
  });
});

test.describe('wycena: formularz', () => {
  test.beforeEach(async ({ page }) => { await page.goto('./#wycena'); });

  test('błędy przy polach i fokus na pierwszym', async ({ page }) => {
    await page.locator('#quote fieldset[data-step="1"] [data-next]').click();
    const scope = page.locator('#quote [data-error="scope"]');
    await expect(scope).toBeVisible();
    await expect(scope).not.toBeEmpty();
    await expect(page.locator('#quote input[name="scope"]').first()).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#quote input[name="scope"]').first()).toBeFocused();
    await expect(page.locator('#quote fieldset[data-step="2"]')).toBeHidden();
  });

  test('cała ścieżka kończy się kartą projektu', async ({ page }) => {
    await fillQuote(page);
    await expect(page.locator('[data-quote-progress]')).toHaveAttribute('aria-valuenow', '3');
    await page.locator('#quote fieldset[data-step="3"] button[type="submit"]').click();
    const card = page.locator('#project-card');
    await expect(card).toBeVisible();
    await expect(card).toBeFocused();
    await expect(card.locator('[data-card="number"]')).toHaveText(/^AS-\d{2}-\d{4}$/);
    await expect(card).toContainText('Wykończenie wnętrz');
    await expect(card).toContainText('Mieszkanie');
    await expect(card).toContainText('54 m²');
    await expect(card).toContainText('Do odświeżenia');
    await expect(card).toContainText('Ola');
    await expect(card).toContainText('nic nie zostało wysłane');
  });

  test('karta zawiera zestaw z próbnika', async ({ page }) => {
    await page.locator('#probnik input[name="wall"][value="kobalt"]').check();
    await fillQuote(page);
    await page.locator('#quote fieldset[data-step="3"] button[type="submit"]').click();
    await expect(page.locator('#project-card')).toContainText('Ściany: kobalt');
  });

  test('„Wstecz” wraca, „Zacznij od nowa” czyści formularz', async ({ page }) => {
    await fillQuote(page);
    await page.locator('#quote fieldset[data-step="3"] [data-back]').click();
    await expect(page.locator('#quote fieldset[data-step="2"]')).toBeVisible();
    await expect(page.getByLabel('Metraż (m²)')).toHaveValue('54');
    await page.locator('#quote fieldset[data-step="2"] [data-next]').click();
    await page.locator('#quote fieldset[data-step="3"] button[type="submit"]').click();
    await page.getByRole('button', { name: 'Zacznij od nowa' }).click();
    await expect(page.locator('#quote fieldset[data-step="1"]')).toBeVisible();
    await expect(page.locator('#project-card')).toBeHidden();
    await expect(page.getByLabel('Metraż (m²)')).toHaveValue('');
  });

  test('Enter w polu nie przeskakuje walidacji', async ({ page }) => {
    await page.locator('#quote').getByLabel('Remonty', { exact: true }).check();
    await page.locator('#quote').getByLabel('Dom').check();
    await page.locator('#quote fieldset[data-step="1"] [data-next]').click();
    await page.getByLabel('Metraż (m²)').fill('abc');
    await page.getByLabel('Metraż (m²)').press('Enter');
    await expect(page.locator('#quote fieldset[data-step="2"]')).toBeVisible();
    await expect(page.locator('#quote [data-error="area"]')).not.toBeEmpty();
  });
});
