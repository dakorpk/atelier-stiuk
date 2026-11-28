// @ts-check
const { test, expect } = require('@playwright/test');

const fillOf = (page, sel) =>
  page.locator(`#probnik [data-room] ${sel}`).first().evaluate((el) => getComputedStyle(el).fill);

test.describe('próbnik materiałów', () => {
  test.beforeEach(async ({ page }) => { await page.goto('./#probnik'); });

  test('wybór koloru ścian przemalowuje pokój', async ({ page }) => {
    await page.locator('#probnik input[name="wall"][value="kobalt"]').check();
    await expect.poll(() => fillOf(page, '[data-part="wall"]')).toBe('rgb(31, 63, 184)');
    await page.locator('#probnik input[name="wall"][value="ochra"]').check();
    await expect.poll(() => fillOf(page, '[data-part="wall"]')).toBe('rgb(227, 162, 26)');
  });

  test('wybór posadzki zmienia płytki', async ({ page }) => {
    const before = await fillOf(page, '[data-part="tile-b"]');
    await page.locator('#probnik').getByLabel('Terakota i krem').check();
    await expect.poll(() => fillOf(page, '[data-part="tile-b"]')).not.toBe(before);
  });

  test('podsumowanie zestawu ogłasza wybór', async ({ page }) => {
    const out = page.locator('[data-probnik-summary]');
    await expect(out).toHaveAttribute('aria-live', 'polite');
    await page.locator('#probnik').getByLabel('Pudrowy róż').check();
    await expect(out).toContainText('pudrowy róż');
  });

  test('obsługa klawiaturą: strzałki zmieniają próbkę', async ({ page }) => {
    const first = page.locator('#probnik input[name="wall"]').first();
    await first.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#probnik input[name="wall"]').nth(1)).toBeChecked();
  });

  test('„Zaskocz mnie” losuje zestaw z każdej grupy', async ({ page }) => {
    await page.evaluate(() => { Math.random = () => 0.99; });
    await page.getByRole('button', { name: 'Zaskocz mnie' }).click();
    for (const group of ['wall', 'floor', 'accent']) {
      await expect(page.locator(`#probnik input[name="${group}"]:checked`)).toHaveCount(1);
      await expect(page.locator(`#probnik input[name="${group}"]`).last()).toBeChecked();
    }
  });

  test('summarize opisuje wybór słowami', async ({ page }) => {
    const text = await page.evaluate(async () =>
      (await import('/atelier-stiuk/js/probnik.js')).summarize({ wall: 'kobalt', floor: 'szachownica', accent: 'koral' }));
    expect(text).toBe('Ściany: kobalt · Posadzka: szachownica czarno-biała · Akcent: koral');
  });
});
