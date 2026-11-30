// @ts-check
// Kroje pisma z własnego serwera: bez Google Fonts, podzbiory z polskimi znakami, licencje OFL obok plików.
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { fillQuote } = require('./helpers');

const ROOT = path.join(__dirname, '..');
const FONTS_DIR = path.join(ROOT, 'fonts');
const FILES = ['fraunces-italic-pl.woff2', 'fraunces-pl.woff2', 'inter-pl.woff2'];
// Ozdobnik w pasku przewijanym: Fraunces go nie ma, rysuje go krój systemowy (tak było też z Google Fonts).
const SYSTEM_SYMBOLS = ['✦'];

/** Zakresy unicode-range z @font-face w style.css, np. „U+20-7E” → [0x20, 0x7e]. */
function cssRanges() {
  const css = fs.readFileSync(path.join(ROOT, 'css', 'style.css'), 'utf-8');
  const all = [...css.matchAll(/unicode-range:\s*([^;]+);/g)].map((m) => m[1].trim());
  expect(all.length).toBe(3);
  expect(new Set(all).size).toBe(1); // jeden zestaw znaków dla wszystkich plików
  return all[0].split(',').map((part) => {
    const [a, b] = part.trim().replace(/^U\+/i, '').split('-');
    return [parseInt(a, 16), parseInt(b || a, 16)];
  });
}

test.describe('kroje pisma z własnego serwera', () => {
  test('strona nie łączy się z Google Fonts i wczytuje lokalne pliki woff2', async ({ page }) => {
    const google = [];
    const local = [];
    page.on('request', (r) => { if (/fonts\.(googleapis|gstatic)\.com/.test(r.url())) google.push(r.url()); });
    page.on('response', (r) => { if (/\/fonts\/[^/]+\.woff2$/.test(r.url())) local.push(`${r.status()} ${path.basename(r.url())}`); });
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    expect(google).toEqual([]);
    expect([...new Set(local)].sort()).toEqual(FILES.map((f) => `200 ${f}`));
  });

  test('Fraunces (prosta i kursywa) oraz Inter są wczytane z polskimi literami', async ({ page }) => {
    await page.goto('./');
    const res = await page.evaluate(async () => {
      await document.fonts.load('800 40px Fraunces', 'Żółć');
      await document.fonts.load('italic 500 40px Fraunces', 'Żółć');
      await document.fonts.load('400 16px Inter', 'Żółć');
      return {
        loaded: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family.replace(/"/g, '')} ${f.style}`),
        roman: document.fonts.check('800 40px Fraunces', 'Zażółć gęślą jaźń'),
        italic: document.fonts.check('italic 500 40px Fraunces', 'Zażółć gęślą jaźń'),
        sans: document.fonts.check('400 16px Inter', 'Zażółć gęślą jaźń'),
      };
    });
    expect(res.loaded).toEqual(expect.arrayContaining(['Fraunces normal', 'Fraunces italic', 'Inter normal']));
    expect(res.roman && res.italic && res.sans).toBe(true);
  });

  test('fonty są zmienne: grubości 500 i 800 Fraunces różnią się szerokością', async ({ page }) => {
    await page.goto('./');
    const [w500, w800] = await page.evaluate(async () => {
      await document.fonts.load('500 40px Fraunces');
      await document.fonts.load('800 40px Fraunces');
      const c = /** @type {CanvasRenderingContext2D} */ (document.createElement('canvas').getContext('2d'));
      return [500, 800].map((w) => { c.font = `${w} 40px Fraunces`; return c.measureText('Remont z rozmachem').width; });
    });
    expect(Math.abs(w800 - w500)).toBeGreaterThan(5);
  });

  test('każdy znak na stronie (także na karcie projektu) mieści się w podzbiorze fontów', async ({ page }) => {
    const ranges = cssRanges();
    await page.goto('./#wycena');
    await fillQuote(page);
    await page.locator('#quote fieldset[data-step="3"] button[type="submit"]').click();
    await expect(page.locator('#project-card')).toBeVisible();
    const text = await page.evaluate(() =>
      document.body.textContent + [...document.querySelectorAll('option')].map((o) => o.textContent).join(''));
    const outside = [...new Set(text)]
      .filter((ch) => !/\s/.test(ch) || ch === ' ')
      .filter((ch) => !SYSTEM_SYMBOLS.includes(ch))
      .filter((ch) => {
        const cp = /** @type {number} */ (ch.codePointAt(0));
        return !ranges.some(([a, b]) => cp >= a && cp <= b);
      });
    expect(outside).toEqual([]);
  });

  test('nagłówki i treść są wczytywane z wyprzedzeniem (preload)', async ({ page }) => {
    await page.goto('./');
    for (const file of ['fraunces-pl.woff2', 'inter-pl.woff2']) {
      const preload = page.locator(`link[rel="preload"][as="font"][href$="${file}"]`);
      await expect(preload).toHaveCount(1);
      await expect(preload).toHaveAttribute('crossorigin', /.*/);
      await expect(preload).toHaveAttribute('type', 'font/woff2');
    }
  });

  test('pliki fontów ważą razem najwyżej 250 KB i mają licencje OFL', async () => {
    const files = fs.readdirSync(FONTS_DIR);
    const woff2 = files.filter((f) => f.endsWith('.woff2')).sort();
    expect(woff2).toEqual(FILES);
    const total = woff2.reduce((s, f) => s + fs.statSync(path.join(FONTS_DIR, f)).size, 0);
    expect(total).toBeLessThanOrEqual(250 * 1024);
    for (const lic of ['OFL-Fraunces.txt', 'OFL-Inter.txt']) {
      expect(files).toContain(lic);
      expect(fs.readFileSync(path.join(FONTS_DIR, lic), 'utf-8')).toContain('SIL OPEN FONT LICENSE');
    }
  });
});
