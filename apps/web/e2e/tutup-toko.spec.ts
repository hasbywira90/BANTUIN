import { expect, test, type Page } from '@playwright/test';
import { pastikanTersalin, siapkanSalin } from './umum/papan-klip.js';

const CONTOH = 'tadi jual 20 es teh 5 ribuan, beli gula 30 ribu';

test('nominal besar muat di rekap dan Beranda pada 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/app');
  await page.getByRole('link', { name: 'Langsung coba Catetin' }).click();
  // Data uji tata letak bisa dicatat tanpa memakai kuota permintaan AI.
  for (const [tipe, nama, jumlah, harga] of [
    ['Uang masuk', 'es teh', '20', '5000'],
    ['Uang keluar', 'gula', '1', '30000'],
    ['Uang masuk', 'Paket pesanan untuk acara ulang tahun', '100', '100000'],
  ] as const) {
    await page.goto('/app/catetin/manual');
    await page.getByRole('button', { name: tipe }).click();
    await page.getByLabel('Nama barang').fill(nama);
    await page.getByLabel('Jumlah', { exact: true }).fill(jumlah);
    await page.getByLabel('Harga satuan').fill(harga);
    await page.getByRole('button', { name: 'Simpan', exact: true }).click();
    await expect(
      page.getByRole('status').filter({ hasText: 'Beres! Sudah kucatat.' }),
    ).toBeVisible();
  }

  for (const jalur of ['/app/catetin/tutup', '/app']) {
    await page.goto(jalur);
    const ringkasan = page.locator('.ringkas-hari, .statistik-minggu');
    await expect(ringkasan).toContainText('10.070.000');
    await expect(ringkasan).toContainText('30.000');
    const utuh = await ringkasan.evaluate((el) => {
      const batas = el.getBoundingClientRect();
      return (
        batas.right <= document.documentElement.clientWidth &&
        [...el.querySelectorAll('dd')].every(
          (n) =>
            n.scrollWidth <= n.clientWidth && n.getBoundingClientRect().right <= batas.right + 1,
        )
      );
    });
    expect(utuh).toBe(true);
  }
});

async function catatContoh(page: Page) {
  const kartu = page.getByRole('main');
  await kartu.getByRole('button', { name: CONTOH }).click();
  await kartu.getByRole('button', { name: 'Kirim' }).click();
  await page.getByRole('button', { name: 'Simpan 2 transaksi' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Beres! Sudah kucatat.' })).toBeVisible();
}

/** HPP es teh lewat IndexedDB langsung (kalkulator HPP sudah diuji di catetin.spec). */
async function simpanHppEsTeh(page: Page, hppPerUnit: number) {
  await page.evaluate(
    (hpp) =>
      new Promise<void>((selesai, gagal) => {
        const buka = indexedDB.open('bantuin');
        buka.onerror = () => gagal(buka.error);
        buka.onsuccess = () => {
          const tx = buka.result.transaction(['produk', 'hpp'], 'readwrite');
          tx.objectStore('produk').put({ id: 'p-esteh', nama: 'es teh', hargaJual: 5000 });
          tx.objectStore('hpp').put({
            id: 'h-esteh',
            produkId: 'p-esteh',
            hasilPerBatch: 1,
            bahan: [],
            tenagaKerja: 0,
            overhead: 0,
            kemasanPerUnit: 0,
            penyusutan: [],
            markup: 0.5,
            hppPerUnit: hpp,
            hargaSaran: 3000,
            dibuatPada: new Date().toISOString(),
          });
          tx.oncomplete = () => {
            buka.result.close();
            selesai();
          };
          tx.onerror = () => gagal(tx.error);
        };
      }),
    hppPerUnit,
  );
}

test('Tutup Toko: catat → sisa uang hari ini → promo WA besok → Salin → tutup (mode demo)', async ({
  page,
  context,
  browserName,
}) => {
  await siapkanSalin(context, browserName);
  await page.goto('/app');
  await page.getByRole('link', { name: 'Langsung coba Catetin' }).click();
  await page.goto('/app');
  await page
    .getByTestId('kartu-tutup-toko')
    .getByRole('link', { name: 'Mulai tutup toko' })
    .click();
  await expect(page).toHaveURL(/\/app\/catetin\/tutup$/);
  await expect(page.getByText('Belum ada penjualan tercatat hari ini.')).toBeVisible();

  await catatContoh(page);
  await expect(page.getByTestId('sisa-uang')).toHaveText(/70\.000/);
  await expect(page.getByTestId('perkiraan-untung')).toHaveText('Belum ketahuan');
  await expect(page.getByTestId('produk-andalan')).toContainText('es teh');

  await page.getByRole('button', { name: 'Bikin teks promo WA' }).click();
  const teks = page.getByLabel(/Teks promo WhatsApp untuk besok/);
  await expect(teks).toHaveValue(/Rp5\.000/);
  await expect(page.getByText('Mode demo')).toBeVisible();
  await page.getByRole('button', { name: 'Salin', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Tersalin.' })).toBeVisible();
  await pastikanTersalin(page, await teks.inputValue());

  await page.getByRole('button', { name: 'Selesai, tutup toko' }).click();
  await expect(page.getByText(/Toko sudah ditutup/)).toBeVisible();
  await page.goto('/app');
  await expect(page.getByTestId('kartu-tutup-toko')).toContainText('Toko sudah ditutup hari ini');
});

test('Promo Aman: dengan HPP, diskon 10% → teks demo Rp4.500', async ({ page }) => {
  await page.goto('/app/catetin/tutup');
  await catatContoh(page);
  await simpanHppEsTeh(page, 2000);
  await page.reload(); // ditulis di luar Dexie, jadi muat ulang agar terbaca

  // 100.000 − 20 × 2.000: belanja gula 30.000 tidak ikut mengurangi untung.
  await expect(page.getByTestId('perkiraan-untung')).toHaveText(/60\.000/);

  const promo = page.getByTestId('promo-aman');
  await expect(promo.getByTestId('batas-promo')).toContainText('Modal per produk');
  await promo.getByRole('button', { name: 'Diskon 10%' }).click();
  await expect(promo.getByRole('status')).toContainText('4.500');
  await page.getByRole('button', { name: 'Bikin teks promo WA' }).click();
  await expect(page.getByLabel(/Teks promo WhatsApp untuk besok/)).toHaveValue(
    /diskon 10%.*Rp4\.500/,
  );
});

test('Input suara: tombol mikrofon ada di Catetin bila browser mendukung', async ({ page }) => {
  await page.goto('/app/catetin');
  const didukung = await page.evaluate(
    () => 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window,
  );
  await expect(page.getByRole('main').getByRole('button', { name: 'Bicara' })).toHaveCount(
    didukung ? 1 : 0,
  );
});
