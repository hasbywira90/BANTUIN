import { expect, test, type Page } from '@playwright/test';

const KALIMAT_DEMO = 'tadi jual 20 es teh 5 ribuan, beli gula 30 ribu';

const teksAngka = (s: string | null) => (s ?? '').replace(/\s/g, ' ');

async function catatLewatChat(page: Page) {
  await page.goto('/app');
  await page.getByRole('link', { name: 'Langsung coba Catetin' }).click();
  // Di desktop panel Cilin juga punya bilah input; batasi ke konten utama.
  const utama = page.getByRole('main');
  await utama.getByRole('button', { name: KALIMAT_DEMO }).click();
  await utama.getByRole('button', { name: 'Kirim' }).click();
  const sheet = page.getByRole('dialog', { name: 'Aku catat begini, benar Kak?' });
  await expect(sheet).toBeVisible();
  await expect(sheet.getByText('Mode demo')).toBeVisible();
  await sheet.getByRole('button', { name: 'Simpan 2 transaksi' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Beres! Sudah kucatat.' })).toBeVisible();
}

test('catat lewat chat (mode demo) → laporan menampilkan angka benar', async ({ page }) => {
  const mulai = Date.now();
  await catatLewatChat(page);
  // UMU-01: dari membuka /app sampai transaksi pertama tersimpan ≤ 60 detik, tanpa login.
  expect(Date.now() - mulai).toBeLessThan(60_000);

  await page.getByRole('link', { name: 'Laporan' }).click();
  await expect(page.getByTestId('total-masuk')).toBeVisible();
  expect(teksAngka(await page.getByTestId('total-masuk').textContent())).toBe('Rp 100.000');
  expect(teksAngka(await page.getByTestId('total-keluar').textContent())).toBe('Rp 30.000');
  expect(teksAngka(await page.getByTestId('untung-bersih').textContent())).toBe('Rp 70.000');

  // Muat ulang tidak menghilangkan data (UMU-04).
  await page.reload();
  expect(teksAngka(await page.getByTestId('untung-bersih').textContent())).toBe('Rp 70.000');
});

for (const lebar of [360, 768, 1280]) {
  test(`tata letak tanpa gulir horizontal di ${lebar} px`, async ({ page }) => {
    await page.setViewportSize({ width: lebar, height: 800 });
    await catatLewatChat(page);
    for (const jalur of [
      '/app/catetin',
      '/app/catetin/tutup',
      '/app/catetin/riwayat',
      '/app/catetin/laporan',
      '/app/catetin/hpp',
      '/app/pengaturan',
    ]) {
      await page.goto(jalur);
      await expect(page.locator('main')).toBeVisible();
      const meluber = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(meluber, `gulir horizontal di ${jalur}`).toBeLessThanOrEqual(0);
    }
    await page.screenshot({ path: `test-results/tata-letak-${lebar}.png`, fullPage: true });
  });
}

test('tanpa internet: catat manual, riwayat, laporan, dan HPP tetap jalan', async ({
  page,
  context,
}) => {
  await page.goto('/app');
  // Tunggu service worker aktif dan semua aset ter-cache.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await context.setOffline(true);

  await page.goto('/app/catetin/manual');
  await expect(
    page.getByText('Lagi tidak ada internet. Pencatatan manual tetap bisa dipakai.'),
  ).toBeVisible();
  await page.getByLabel('Nama barang').fill('kopi');
  await page.getByLabel('Jumlah').fill('3');
  await page.getByLabel('Harga satuan').fill('4000');
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Beres! Sudah kucatat.' })).toBeVisible();

  await page.getByRole('link', { name: 'Riwayat', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Edit kopi' })).toBeVisible();

  await page.getByRole('link', { name: 'Laporan' }).click();
  expect(teksAngka(await page.getByTestId('total-masuk').textContent())).toBe('Rp 12.000');

  await page.getByRole('link', { name: 'HPP' }).click();
  await expect(page.getByText(/Langkah 1 dari 4/)).toBeVisible();
});
