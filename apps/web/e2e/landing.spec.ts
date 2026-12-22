import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const teksAngka = (s: string | null) => (s ?? '').replace(/\s/g, ' ');

test('hero → Coba BANTUIN membuka /app dalam satu klik (LAN-03)', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('main').getByRole('link', { name: 'Coba BANTUIN' }).first().click();
  await expect(page).toHaveURL(/\/app$/);
});

test('demo Catetin: chip → Simpan → Rp100.000/Rp30.000/Rp70.000, tanpa permintaan /api/ai (LAN-06)', async ({
  page,
}) => {
  const permintaanAi: string[] = [];
  page.on('request', (r) => {
    if (new URL(r.url()).pathname.startsWith('/api/ai')) permintaanAi.push(r.url());
  });
  await page.goto('/');
  const demo = page.locator('#demo');
  await demo.scrollIntoViewIfNeeded();
  await expect(demo.getByText('Mode demo · tanpa AI')).toBeVisible();
  await demo
    .getByRole('button', { name: 'tadi jual 20 es teh 5 ribuan, beli gula 30 ribu' })
    .click();
  await demo.getByRole('button', { name: 'Simpan 2 transaksi' }).click();
  await expect(demo.getByTestId('demo-masuk')).toHaveAttribute('data-nilai', '100000');
  await expect(demo.getByTestId('demo-masuk')).toHaveText(/Rp\s?100\.000/);
  expect(teksAngka(await demo.getByTestId('demo-keluar').textContent())).toMatch(/Rp 30\.000/);
  await expect(demo.getByTestId('demo-untung')).toHaveText(/Rp\s?70\.000/);
  expect(permintaanAi).toEqual([]);
});

test('gelembung panorama membuka tab modul di demo', async ({ page }) => {
  await page.goto('/');
  // Panorama dimuat lazy saat mendekati layar.
  await page.locator('footer').scrollIntoViewIfNeeded();
  const gelembung = page.getByRole('button', { name: /Keripik Mbak Ani/ });
  await gelembung.scrollIntoViewIfNeeded();
  await gelembung.click();
  await expect(page.getByRole('tab', { name: /Siapin/ })).toHaveAttribute('aria-selected', 'true');
});

test.describe('gerak dikurangi (LAN-07, ADR-016)', () => {
  test.use({ reducedMotion: 'reduce' });

  test('Lenis tidak aktif dan alur cara kerja tampil penuh', async ({ page }) => {
    await page.goto('/');
    await page.locator('#cara-kerja').scrollIntoViewIfNeeded();
    await expect(page.locator('html')).not.toHaveClass(/lenis/);
    const buku = page.locator('section.alur-bagian');
    await expect(buku).toHaveAttribute('data-tampil', 'true');
    const baris = buku.getByRole('listitem');
    await expect(baris).toHaveCount(4);
    for (const judul of [
      'Cek kondisi usaha',
      'Catat penjualan lewat chat',
      'Bikin konten promosi',
      'Siapkan berkas',
    ]) {
      await expect(buku.getByText(judul)).toBeVisible();
    }
  });
});

test.describe('desktop', () => {
  test.use({ viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false });

  test('Lenis aktif tanpa preferensi gerak dikurangi dan tautan jangkar menggulir', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/lenis/);
    await page.getByRole('banner').getByRole('link', { name: 'Tanya jawab' }).click();
    await expect(page.getByRole('heading', { name: /Yang sering ditanyakan/ })).toBeFocused();
  });
});

for (const lebar of [360, 768, 1280]) {
  test(`tanpa gulir horizontal halaman di ${lebar} px`, async ({ page }) => {
    await page.setViewportSize({ width: lebar, height: 800 });
    await page.goto('/');
    await page.locator('footer').scrollIntoViewIfNeeded();
    const lebih = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(lebih).toBeLessThanOrEqual(0);
  });
}

test('axe: tanpa pelanggaran serius atau kritis', async ({ page }) => {
  // Keadaan stabil tanpa animasi masuk yang sedang berjalan (kontras dihitung pada opasitas penuh).
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  // Muat semua bagian lazy sebelum diperiksa.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, 0);
  });
  const hasil = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
    .analyze();
  const berat = hasil.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(berat.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
});

test('gerak masuk: semua bagian muncul setelah digulir dan tidak ada yang tersembunyi', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('.landing')).toHaveAttribute('data-gerak', 'aktif');
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
  });
  await expect(page.locator('[data-muncul]:not(.tampil)')).toHaveCount(0);
  await page.waitForTimeout(1500); // transisi terakhir selesai
  const tersembunyi = await page.evaluate(
    () =>
      [...document.querySelectorAll('[data-muncul]')].filter(
        (e) => getComputedStyle(e).opacity === '0',
      ).length,
  );
  expect(tersembunyi).toBe(0);
});
