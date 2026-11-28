// @ts-check
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { fillQuote } = require('./helpers');

async function axe(page) {
  const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  return res.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
}

test.describe('dostępność (axe, WCAG 2 AA)', () => {
  test('strona bez naruszeń', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    expect(await axe(page)).toEqual([]);
  });

  test('karta projektu bez naruszeń', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./#wycena');
    await fillQuote(page);
    await page.locator('#quote fieldset[data-step="3"] button[type="submit"]').click();
    await expect(page.locator('#project-card')).toBeVisible();
    expect(await axe(page)).toEqual([]);
  });

  test('menu telefonu otwiera się i zamyka klawiszem Esc', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'tylko telefon');
    await page.goto('./');
    const toggle = page.locator('[data-nav-toggle]');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#menu a[href="#uslugi"]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
  });
});

test.describe('przyklejony CTA', () => {
  test('telefon: ukryty na górze, widoczny w treści, ukryty przy wycenie', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'tylko telefon');
    await page.goto('./');
    const cta = page.locator('.sticky-cta');
    await expect(cta).not.toHaveClass(/is-shown/);
    await page.locator('#uslugi .service').nth(1).scrollIntoViewIfNeeded();
    await expect(cta).toHaveClass(/is-shown/);
    await page.locator('#quote').scrollIntoViewIfNeeded();
    await expect(cta).not.toHaveClass(/is-shown/);
  });

  test('telefon: nie zasłania karty projektu', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'tylko telefon');
    await page.goto('./#wycena');
    await fillQuote(page);
    await page.locator('#quote fieldset[data-step="3"] button[type="submit"]').click();
    await page.locator('#project-card [data-restart]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await expect(page.locator('.sticky-cta')).not.toHaveClass(/is-shown/);
  });

  test('komputer: niewidoczny', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'tylko komputer');
    await page.goto('./');
    await page.locator('#proces').scrollIntoViewIfNeeded();
    await expect(page.locator('.sticky-cta')).toBeHidden();
  });
});

test('budżet: HTML + CSS + JS ≤ 150 KB', () => {
  const root = path.join(__dirname, '..');
  const files = ['index.html', 'css/style.css', ...fs.readdirSync(path.join(root, 'js')).map((f) => `js/${f}`)];
  const total = files.reduce((sum, f) => sum + fs.statSync(path.join(root, f)).size, 0);
  expect(total).toBeLessThanOrEqual(150 * 1024);
});
