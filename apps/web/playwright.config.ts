import { defineConfig, devices } from '@playwright/test';

const PORT = 4319;

/**
 * Batas laju server dihitung per alamat IP (12 permintaan AI per menit). Tiap mesin dan tiap pekerja
 * mengaku dari alamat sendiri, supaya uji yang berjalan bersamaan tidak saling menghabiskan jatah.
 */
const dariAlamat = (mesin: number) => ({
  'x-forwarded-for': `10.0.${mesin}.${process.env.TEST_PARALLEL_INDEX ?? 0}`,
});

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
  // Mesin Chrome di Android dan Safari di iPhone (SDD 13).
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Pixel 7'], extraHTTPHeaders: dariAlamat(1) },
    },
    {
      name: 'webkit',
      use: { ...devices['iPhone 14'], extraHTTPHeaders: dariAlamat(2) },
      // WebKit untuk Windows memakai papan klip sistem: uji Salin yang berjalan bersamaan saling
      // menimpa, isi papan klip komputer ini ikut tertimpa, dan uji itu gagal selama layar terkunci.
      workers: 1,
    },
  ],
  webServer: {
    command: 'npm run build && node apps/api/dist/index.js',
    cwd: '../..',
    url: `http://localhost:${PORT}/api/health`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: { DEMO_MODE: 'true', NODE_ENV: 'production', PORT: String(PORT) },
  },
});
