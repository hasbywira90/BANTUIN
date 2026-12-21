import { expect, test } from '@playwright/test';

const teksAngka = (s: string | null) => (s ?? '').replace(/\s/g, ' ');

test('Cekin → Kartu Kondisi → tombol rencana membuka Catetin', async ({ page }) => {
  const mulai = Date.now();
  await page.goto('/app');
  await page.getByRole('link', { name: 'Cek kondisi usahaku' }).click();
  await page.getByRole('button', { name: 'Mulai pertanyaan' }).click();
  for (const jawab of [
    'Kuliner (makanan dan minuman)',
    'WhatsApp',
    'Hampir tidak pernah',
    'Tidak mencatat',
    'Kira-kira saja',
    'Belum, tapi tahu caranya',
    'Nyaman',
  ]) {
    await page.getByLabel(jawab, { exact: true }).check();
    await page.getByRole('button', { name: /^(Lanjut|Lihat hasil)$/ }).click();
  }
  await expect(page.getByRole('heading', { name: 'Kondisi usaha Kakak' })).toBeVisible();
  // CEK-01: selesai ≤ 3 menit (di sini jauh lebih cepat karena otomatis).
  expect(Date.now() - mulai).toBeLessThan(180_000);
  await expect(page.getByTestId('area-pemasaran')).toContainText('Prioritas');
  await expect(page.getByTestId('area-digital')).toContainText('Aman');
  // Mode demo: rencana AI cocok dengan fixture, ringkasan tampil berpenanda.
  await expect(page.getByText('Mode demo')).toBeVisible();
  await expect(page.getByRole('link', { name: /^Buka: / })).toHaveCount(12);

  await page.getByRole('link', { name: 'Buka: Catat semua penjualan selama 7 hari' }).click();
  await expect(page).toHaveURL(/\/app\/catetin$/);
  await expect(page.getByLabel('Ketik transaksi')).toBeVisible();

  // Beranda: saran Cilin dan rencana minggu berjalan.
  await page.goto('/app');
  await expect(page.getByTestId('saran-cilin')).toBeVisible();
  await expect(page.getByText('Minggu 1 dari 4')).toBeVisible();
});

test('Ramein → hasil bertab → Salin', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/app/ramein');
  await page.getByRole('button', { name: 'Pakai contoh' }).click();
  await page.getByRole('button', { name: 'Bikin konten' }).click();
  await page.getByRole('tab', { name: 'WhatsApp' }).click();
  await page.getByRole('button', { name: 'Salin teks promo whatsapp' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Tersalin.' })).toBeVisible();
  const disalin = await page.evaluate(() => navigator.clipboard.readText());
  expect(disalin).toContain('Keripik singkong');
  await page.getByRole('tab', { name: 'Kalender' }).click();
  await expect(page.getByRole('heading', { name: /^Hari \d$/ })).toHaveCount(7);
});

test('Siapin → Ringkasan Usaha berisi angka dari transaksi contoh', async ({ page }) => {
  await page.goto('/app/catetin');
  await page
    .getByRole('button', { name: 'tadi jual 20 es teh 5 ribuan, beli gula 30 ribu' })
    .click();
  await page.getByRole('button', { name: 'Kirim' }).click();
  await page.getByRole('button', { name: 'Simpan 2 transaksi' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Beres! Sudah kucatat.' })).toBeVisible();

  await page.goto('/app/siapin');
  await expect(
    page.getByText('Syarat bisa berubah. Cek ulang di situs resmi sebelum mengurus.'),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Ringkasan Usaha' }).click();
  await expect(page.getByTestId('rata-pemasukan')).toBeVisible();
  expect(teksAngka(await page.getByTestId('rata-pemasukan').textContent())).toBe('Rp 100.000');
  await expect(page.getByTestId('bulan-tercatat')).toHaveText('1');
  await expect(page.getByText('es teh', { exact: true })).toBeVisible();
});

test('desktop: panel chat Cilin di kanan bisa diciutkan', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/app/catetin/laporan');
  const panel = page.getByRole('complementary', { name: 'Chat Cilin' });
  await expect(panel).toBeVisible();
  await panel.getByRole('button', { name: 'Halo Cilin' }).click();
  await panel.getByRole('button', { name: 'Kirim' }).click();
  await expect(panel.getByText('Mode demo')).toBeVisible();
  await page.getByRole('button', { name: 'Ciutkan panel Cilin' }).click();
  await expect(panel).toBeHidden();
  await page.getByRole('button', { name: 'Chat Cilin' }).click();
  await expect(page.getByRole('complementary', { name: 'Chat Cilin' })).toBeVisible();
  // Tidak dobel di halaman chat Cilin.
  await page.goto('/app/cilin');
  await expect(page.getByRole('complementary', { name: 'Chat Cilin' })).toHaveCount(0);
});
