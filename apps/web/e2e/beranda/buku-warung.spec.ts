import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'block' });

test('Beranda dari kosong ke uang keluar, angka tetap ada setelah muat ulang dan daftar valid', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/app');
  await page.getByRole('link', { name: 'Langsung coba Catetin' }).tap();
  await expect(page).toHaveURL(/\/app\/catetin$/);
  await page
    .getByRole('navigation', { name: 'Navigasi utama' })
    .getByRole('link', { name: 'Beranda' })
    .tap();
  await expect(page.getByText('Belum ada catatan usaha.')).toBeVisible();
  await page.getByRole('link', { name: 'Catat transaksi' }).tap();
  await expect(page).toHaveURL(/\/app\/catetin$/);
  await page.goto('/app/catetin/manual');
  await page.getByRole('button', { name: 'Uang keluar' }).tap();
  await page.getByLabel('Nama barang').fill('Tepung');
  await page.getByLabel('Jumlah', { exact: true }).fill('3');
  await page.getByLabel('Harga satuan').fill('14000');
  await page.getByRole('button', { name: 'Simpan', exact: true }).tap();
  await expect(page.getByText('Beres! Sudah kucatat.')).toBeVisible();
  await page.goto('/app');
  const buku = page.getByRole('region', { name: 'Lebih banyak keluar minggu ini' });
  await expect(buku.getByTestId('untung-minggu')).toHaveText(/42\.000/);
  await page.reload();
  await expect(buku.getByTestId('untung-minggu')).toHaveText(/42\.000/);
  await expect(page.getByTestId('saran-cilin')).toBeVisible();
  const hasil = await new AxeBuilder({ page })
    .include('.beranda')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(hasil.violations).toEqual([]);
  await buku.getByRole('link', { name: 'Lihat laporan' }).press('Enter');
  await expect(page).toHaveURL(/\/app\/catetin\/laporan$/);
});

test('penyimpanan gagal dibuka sekali, Beranda memberi jalan untuk mencoba lagi', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem('bantuin:sapaanSelesai', '1');
    if (sessionStorage.getItem('gagal-buka')) return;
    sessionStorage.setItem('gagal-buka', '1');
    const buka = IDBFactory.prototype.open;
    IDBFactory.prototype.open = function (nama, versi) {
      if (nama === 'bantuin') throw new DOMException('Uji gagal buka', 'UnknownError');
      return buka.call(this, nama, versi);
    };
  });
  await page.goto('/app');
  const galat = page.getByRole('main').getByRole('alert');
  await expect(galat).toContainText('belum bisa dibaca');
  await expect(page.getByText('Belum ada catatan usaha.')).toHaveCount(0);
  await galat.getByRole('button', { name: 'Muat ulang' }).tap();
  await expect(page.getByText('Belum ada catatan usaha.')).toBeVisible();
  await expect(galat).toHaveCount(0);
});
