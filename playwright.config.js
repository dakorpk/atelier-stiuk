// @ts-check
// Testy Atelier Stiuk. Uruchamianie z katalogu głównego portfolio:
//   npm run test:stiuk   (zrzuty: npm run shots:stiuk)
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 30_000,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4317/atelier-stiuk/',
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
    // Wspólny serwer z katalogu głównego portfolio (serve.py), każdy projekt pod własną ścieżką.
    command: 'python serve.py 4317',
    cwd: '..',
    url: 'http://localhost:4317/atelier-stiuk/',
    reuseExistingServer: true,
  },
});
