// Zrzuty do przeglądu wizualnego (z katalogu głównego portfolio):
//   npm run shots:stiuk   → atelier-stiuk/zrzuty/
const path = require('path');
const { test, expect } = require('@playwright/test');
const { scrollThrough, fillQuote } = require('./helpers');

const out = (info, name) => path.join(__dirname, '..', 'zrzuty', `${info.project.name}-${name}.png`);

test.describe('zrzuty @shots', () => {
  test('hero po sekwencji @shots', async ({ page }, info) => {
    await page.goto('./');
    await page.waitForTimeout(4500);
    await page.screenshot({ path: out(info, '01-hero') });
  });

  test('hero w trakcie budowy @shots', async ({ page }, info) => {
    await page.goto('./');
    await page.waitForTimeout(1500);
    await page.screenshot({ path: out(info, '01b-hero-w-trakcie') });
  });

  test('cała strona @shots', async ({ page }, info) => {
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    await scrollThrough(page);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(4000);
    await page.screenshot({ path: out(info, '02-cala-strona'), fullPage: true });
  });

  test('sekcje w kadrze @shots', async ({ page }, info) => {
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    for (const [id, name] of [['#uslugi', '03-uslugi'], ['#probnik', '04-probnik'], ['#proces', '05-proces'], ['#zasady', '06-zasady'], ['#wycena', '07-wycena'], ['#kontakt', '08-stopka']]) {
      await page.locator(id).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
      await page.waitForTimeout(1300);
      await page.screenshot({ path: out(info, name) });
    }
  });

  test('próbnik po zmianie zestawu @shots', async ({ page }, info) => {
    await page.goto('./#probnik');
    await page.locator('#probnik input[name="wall"][value="roz"]').check();
    await page.locator('#probnik input[name="floor"][value="terakota"]').check();
    await page.locator('#probnik input[name="accent"][value="kobalt"]').check();
    await page.locator('#probnik').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
    await page.waitForTimeout(1300);
    await page.screenshot({ path: out(info, '09-probnik-zmiana') });
  });

  test('wycena: błąd i karta projektu @shots', async ({ page }, info) => {
    await page.goto('./#wycena');
    await page.locator('#quote fieldset[data-step="1"] [data-next]').click();
    await page.locator('.quote__panel').scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    await page.locator('.quote__panel').screenshot({ path: out(info, '10-wycena-blad') });
    await page.goto('./#wycena');
    await fillQuote(page);
    await page.locator('#quote fieldset[data-step="3"] button[type="submit"]').click();
    await expect(page.locator('#project-card')).toBeVisible();
    await page.waitForTimeout(800);
    await page.locator('.quote__panel').screenshot({ path: out(info, '11-karta-projektu') });
  });

  test('menu telefonu @shots', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'tylko telefon');
    await page.goto('./');
    await page.locator('[data-nav-toggle]').click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: out(info, '12-menu') });
  });

  test('ogranicz ruch @shots', async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: out(info, '13-reduced-motion') });
  });

  test('320 px @shots', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'tylko telefon');
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('./');
    await page.waitForTimeout(4500);
    await page.screenshot({ path: out(info, '14-320px') });
  });
});
