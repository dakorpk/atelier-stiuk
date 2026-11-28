// @ts-check
const { test, expect } = require('@playwright/test');
const { scrollThrough } = require('./helpers');

test.describe('sekcje', () => {
  test('cztery usługi z konkretnymi pracami', async ({ page }) => {
    await page.goto('./');
    const cards = page.locator('#uslugi .service');
    await expect(cards).toHaveCount(4);
    await expect(cards.locator('h3')).toHaveText(['Remonty', 'Wykończenia wnętrz', 'Poprawki', 'Architektura wnętrz']);
    for (const card of await cards.all()) {
      expect(await card.locator('li').count()).toBeGreaterThanOrEqual(3);
    }
  });

  test('pasek przewijany wymienia wszystkie usługi', async ({ page }) => {
    await page.goto('./');
    const marquee = page.locator('.marquee');
    await expect(marquee).toHaveAttribute('aria-hidden', 'true');
    const t = (await marquee.textContent() || '').toUpperCase();
    for (const word of ['REMONTY', 'WYKOŃCZENIA', 'POPRAWKI', 'ARCHITEKTURA WNĘTRZ']) expect(t).toContain(word);
  });

  test('proces w pięciu krokach i co najmniej cztery zasady', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('#proces ol > li')).toHaveCount(5);
    expect(await page.locator('#zasady .rule').count()).toBeGreaterThanOrEqual(4);
  });

  test('sekcje pojawiają się po przewinięciu', async ({ page }) => {
    await page.goto('./');
    await scrollThrough(page);
    await expect(page.locator('.reveal:not(.is-visible)')).toHaveCount(0);
  });

  test('menu zawiera wszystkie sekcje', async ({ page }) => {
    await page.goto('./');
    for (const id of ['uslugi', 'probnik', 'proces', 'zasady', 'kontakt', 'wycena']) {
      await expect(page.locator(`#menu a[href="#${id}"]`)).toHaveCount(1);
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
  });

  test('stopka: dane fikcyjne, autor, źródła', async ({ page }) => {
    await page.goto('./');
    const footer = page.locator('footer#kontakt');
    await expect(footer).toContainText('fikcyjny');
    await expect(footer).toContainText('Projekt portfolio');
    await expect(footer).toContainText('Oskar Piwowar');
    await expect(footer.locator('a[href*="fonts.google.com"]')).toHaveCount(2);
  });
});
