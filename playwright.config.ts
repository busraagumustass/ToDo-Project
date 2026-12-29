import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  timeout: 15_000,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: 'http://localhost:4173',
    locale: 'tr-TR',
    trace: 'retain-on-failure',
    // Yüklü bir tarayıcıyı kullanmak için: PW_CHANNEL=msedge veya chrome
    channel: process.env.PW_CHANNEL,
  },
  // Üretim derlemesi test edilir; önce `npm run build` gerekir.
  webServer: {
    command: 'npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: false,
  },
})
