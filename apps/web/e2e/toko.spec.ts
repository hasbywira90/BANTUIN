import { expect, test, type Page } from '@playwright/test';

/**
 * Warung 3D di hero (ADR-022). Mesin uji menggambar tanpa GPU, jadi bawaannya poster. Uji 3D
 * mengizinkan penggambar perangkat lunak dengan mengubah pemeriksaannya di berkas pekerja.
 */
test.use({ serviceWorkers: 'block' });

const BERKAS_3D = /\/assets\/(dunia|toko3d\.worker)-[\w-]+\.js$/;

const catatPermintaan = (page: Page) => {
  const urut: string[] = [];
  page.on('requestfinished', (r) => urut.push(`selesai ${r.url()}`));
  page.on('request', (r) => urut.push(`minta ${r.url()}`));
  return urut;
};
const letak = (urut: string[], pola: RegExp) => urut.findIndex((u) => pola.test(u));

test('tanpa GPU: poster dengan keterangan, three.js tidak diunduh, isi hero lengkap', async ({
  page,
}) => {
  const urut = catatPermintaan(page);
  await page.goto('/', { waitUntil: 'networkidle' });
  const poster = page.getByRole('img', { name: /^Warung Bu Rina di Jalan Cilin/ });
  await expect(poster).toBeVisible();
  expect(await poster.evaluate((g: HTMLImageElement) => g.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('.toko canvas')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /gerakan warung/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Lihat cara kerja' })).toBeVisible();
  expect(letak(urut, /\/dunia-/)).toBe(-1);
});

test.describe('dengan WebGL', () => {
  // WebKit untuk Windows tidak bisa menggambar WebGL di pekerja.
  test.skip(({ browserName }) => browserName !== 'chromium');
  test.beforeEach(({ context }) =>
    context.route('**/assets/toko3d.worker-*.js', async (rute) => {
      const asli = await rute.fetch();
      const kode = (await asli.text()).replace('swiftshader', 'tidak-ada');
      await rute.fulfill({ response: asli, body: kode });
    }),
  );

  test('3D diunduh setelah poster selesai, menggantikannya, dan bisa dihentikan', async ({
    page,
  }) => {
    const urut = catatPermintaan(page);
    await page.goto('/');
    // Tombol muncul sebelum adegan bergerak. Dijeda, supaya mesin uji yang lambat tidak menyerah.
    await page.getByRole('button', { name: 'Hentikan gerakan warung' }).click();
    const warung = page.locator('.toko[data-hidup]');
    await expect(warung.locator('canvas')).toBeVisible();
    await expect(warung.locator('img')).toHaveCSS('opacity', '0');
    // Kanvas kosong hanya menghasilkan bidang krem berukuran beberapa KB.
    expect((await warung.screenshot()).length).toBeGreaterThan(50_000);
    await expect(page.getByRole('button', { name: 'Jalankan gerakan warung' })).toBeVisible();

    const poster = letak(urut, /^selesai .*\/toko-\d+-[\w-]+\.webp$/);
    expect(poster).toBeGreaterThan(-1);
    expect(letak(urut, /^minta .*\/(dunia|toko3d)/)).toBeGreaterThan(poster);

    // Anggaran bundel 3D (ADR-022), terpisah dari 170 KB JavaScript awal.
    const berkas = [...new Set(urut.map((u) => u.split(' ')[1]!))].filter((u) => BERKAS_3D.test(u));
    expect(berkas).toHaveLength(2);
    const ukuran = await Promise.all(
      berkas.map(async (u) => {
        const jawab = await page.request.get(u, { headers: { 'accept-encoding': 'gzip' } });
        return Number(jawab.headers()['content-length']);
      }),
    );
    expect(ukuran.reduce((a, b) => a + b)).toBeLessThanOrEqual(150_000);
  });

  test('bundel 3D yang gagal diunduh membiarkan posternya', async ({ page }) => {
    await page.route('**/assets/dunia-*.js', (rute) => rute.abort());
    await page.goto('/');
    await page.waitForRequest(/\/dunia-/);
    await expect(page.locator('.toko canvas')).toHaveCount(0);
    await expect(page.getByRole('img', { name: /^Warung Bu Rina/ })).toHaveCSS('opacity', '1');
    await page.getByRole('main').getByRole('link', { name: 'Coba BANTUIN' }).first().click();
    await expect(page).toHaveURL(/\/app$/);
  });
});
