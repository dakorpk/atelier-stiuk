// @ts-check
// Testy Atelier Stiuk. Uruchamianie z katalogu głównego portfolio:
//   Projekt działa samodzielnie: własny serwer (serve.py) na porcie 4319.
//   Z tego folderu: npm test. Z folderu nadrzędnego portfolio: npm run test:stiuk.
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 30_000,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4319/',
    locale: 'pl-PL',
    timezoneId: 'Europe/Warsaw',
  },
  projects: [
    {
      name: 'mobile',
      use: {
        ...devices['Pixel 7'],
        browserName: 'chromium',
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: 'desktop',
      use: { browserName: 'chromium', viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
        command: 'python serve.py 4319',
    url: 'http://localhost:4319/',
    reuseExistingServer: true,
  },
});
