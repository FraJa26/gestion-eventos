// Pruebas end-to-end (E2E): navegador real + aplicación real + API REST real (json-server).
// Usan puertos y una base de datos propios (3101 / 5174) para no tocar tus datos de desarrollo.
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  fullyParallel: false,
  workers: 1, // comparten la misma base de datos, así que corren una tras otra
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:5174',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    locale: 'es-PE',
    // Solo para entornos donde ya existe un Chrome instalado: PLAYWRIGHT_CHROME_PATH=/ruta/a/chrome
    launchOptions: process.env.PLAYWRIGHT_CHROME_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROME_PATH, args: ['--no-sandbox'] }
      : {},
  },
  webServer: [
    { command: 'npm run api:e2e', url: 'http://localhost:3101/eventos', reuseExistingServer: false, timeout: 60_000 },
    { command: 'npm run dev:e2e', url: 'http://localhost:5174', reuseExistingServer: false, timeout: 60_000 },
  ],
});
