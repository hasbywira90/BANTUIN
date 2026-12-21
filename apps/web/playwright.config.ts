import { defineConfig, devices } from '@playwright/test';

const PORT = 4319;

/**
 * Uji E2E terhadap hasil build sungguhan: Express menyajikan apps/web/dist dengan DEMO_MODE=true,
 * jadi tidak ada panggilan ke layanan AI.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  fullyParallel: false,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'id-ID',
    timezoneId: 'Asia/Jakarta',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Pixel 7'], browserName: 'chromium' } }],
  webServer: {
    command: 'npm run build && node apps/api/dist/index.js',
    cwd: '../..',
    url: `http://localhost:${PORT}/api/health`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: { DEMO_MODE: 'true', NODE_ENV: 'production', PORT: String(PORT) },
  },
});
