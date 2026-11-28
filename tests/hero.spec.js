// @ts-check
const { test, expect } = require('@playwright/test');

const LAYERS = ['plan', 'tynk', 'farba', 'tapeta', 'marmur', 'posadzka', 'detale'];

test.describe('hero: od rzutu do wnętrza', () => {
  test('od razu widać, co firma robi i jak się umówić', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('h1')).toContainText('Remont');
    await expect(page.locator('.hero__lead')).toContainText('remont');
    await expect(page.locator('.hero__lead')).toContainText('architektur');
    const cta = page.locator('.hero a.cta');
    await expect(cta).toHaveText('Umów wycenę');
    await expect(cta).toHaveAttribute('href', '#wycena');
    await expect(cta).toBeInViewport();
  });

  test('„z rozmachem.” zostaje w jednej linii i nie wystaje poza ekran', async ({ page }) => {
    for (const width of [320, 390, 960, 1100, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('./');
      const box = await page.locator('.hero__title em').evaluate((el) => ({
        lines: el.getClientRects().length, right: el.getBoundingClientRect().right, vw: document.documentElement.clientWidth,
      }));
      expect(box.lines, `szerokość ${width}`).toBe(1);
      expect(box.right, `szerokość ${width}`).toBeLessThanOrEqual(box.vw);
    }
  });

  test('pokój ma warstwy remontu w kolejności', async ({ page }) => {
    await page.goto('./');
    const names = await page.locator('.hero [data-room] [data-layer]').evaluateAll((els) => els.map((e) => e.getAttribute('data-layer')));
    expect(names).toEqual(LAYERS);
    await expect(page.locator('.hero [data-room]')).toHaveAttribute('aria-hidden', 'true');
  });

  test('po sekwencji wszystkie warstwy są widoczne', async ({ page }) => {
    await page.goto('./');
    const last = page.locator('.hero [data-layer="detale"]');
    await expect.poll(() => last.evaluate((el) => Number(getComputedStyle(el).opacity)), { timeout: 8000 }).toBe(1);
  });

  test('„ogranicz ruch”: stan wykończony od razu, bez animacji', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    const states = await page.locator('.hero [data-layer]').evaluateAll((els) =>
      els.map((e) => ({ o: getComputedStyle(e).opacity, a: getComputedStyle(e).animationName })));
    for (const s of states) expect(s.a).toBe('none');
    // Rzut leży pod spodem (zasłonięty), pozostałe warstwy są w pełni widoczne.
    expect(states.slice(1).every((s) => s.o === '1')).toBe(true);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });

  test('przycisk „Umów wycenę” prowadzi do konfiguratora', async ({ page }) => {
    await page.goto('./');
    await page.locator('.hero a.cta').click();
    await expect(page).toHaveURL(/#wycena$/);
    await expect(page.locator('#quote fieldset[data-step="1"]')).toBeVisible();
  });
});
