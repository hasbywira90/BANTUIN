import { expect, test } from '@playwright/test';

test('kode inti dan font diminta sejak HTML, titik masuk tidak menunggu React', async ({
  request,
}) => {
  const html = await (await request.get('/app/cekin')).text();
  const pramuat = [...html.matchAll(/<link rel="(?:modulepreload|preload)"[^>]*href="([^"]+)"/g)]
    .map((m) => m[1]!)
    .join(' ');
  for (const nama of ['react-', 'main-', 'plus-jakarta-sans', 'jetbrains-mono'])
    expect(pramuat).toContain(nama);

  // Impor statis ke chunk besar membuat halaman baru diunduh setelah React selesai.
  const masuk = html.match(/<script type="module"[^>]*src="([^"]+)"/)![1]!;
  const kode = await (await request.get(masuk)).text();
  const statis = [...kode.matchAll(/(?:from|import)\s*"\.\/([^"]+)"/g)].map((m) => m[1]!);
  expect(statis.filter((b) => !b.startsWith('muat-'))).toEqual([]);
});

test.describe('anggaran JavaScript awal (SDD 5.5)', () => {
  test.use({ serviceWorkers: 'block', viewport: { width: 1440, height: 900 } });

  // Yang dihitung: semua JavaScript yang diunduh saat halaman dibuka, tanpa digulir atau diketuk.
  // Mesin uji tanpa GPU, jadi landing memakai poster. Bundel 3D punya batas sendiri (toko.spec.ts).
  test('landing paling banyak 170 KB, halaman aplikasi 200 KB (gzip)', async ({ context }) => {
    const ukur = async (alamat: string) => {
      const page = await context.newPage();
      const skrip = new Set<string>();
      page.on('request', (r) => {
        if (r.url().endsWith('.js')) skrip.add(r.url());
      });
      await page.goto(alamat, { waitUntil: 'networkidle' });
      await page.waitForTimeout(2000); // bagian yang menunggu browser luang
      const berkas = await Promise.all(
        [...skrip].map((u) => page.request.get(u, { headers: { 'accept-encoding': 'gzip' } })),
      );
      return {
        kb: berkas.reduce((n, b) => n + Number(b.headers()['content-length']), 0) / 1000,
        kode: (await Promise.all(berkas.map((b) => b.text()))).join(),
      };
    };
    const [landing, ...aplikasi] = await Promise.all(
      ['/', '/app', '/app/catetin', '/app/cekin', '/app/ramein', '/app/siapin', '/app/cilin'].map(
        ukur,
      ),
    );
    expect(landing!.kb).toBeGreaterThan(100); // pengukurannya sendiri bekerja
    expect(landing!.kb).toBeLessThanOrEqual(170);
    expect(landing!.kode).not.toContain('THREE.');
    for (const { kb } of aplikasi) expect(kb).toBeLessThanOrEqual(200);
  });
});

test('landing sampai semua tab demo terpakai tidak mengunduh kode aplikasi', async ({ page }) => {
  // Dexie, zod, dan navigasi /app.
  const TANDA = ['DexieError', '$ZodType', 'Navigasi utama'];
  const skrip = new Set<string>();
  page.on('request', (r) => {
    if (r.url().endsWith('.js')) skrip.add(r.url());
  });
  const terunduh = async () => {
    const isi = await Promise.all([...skrip].map(async (u) => (await page.request.get(u)).text()));
    return TANDA.filter((tanda) => isi.some((kode) => kode.includes(tanda)));
  };

  await page.goto('/');
  const demo = page.locator('#demo');
  await demo.scrollIntoViewIfNeeded();
  await demo.getByRole('button', { name: /tadi jual 20 es teh/ }).click();
  await expect(demo.getByRole('button', { name: 'Simpan 2 transaksi' })).toBeVisible();
  for (const nama of ['Cekin', 'Ramein', 'Siapin']) {
    await demo.getByRole('tab', { name: nama }).click();
    await expect(demo.getByRole('tabpanel').getByRole('log')).toBeVisible();
  }
  expect(await terunduh()).toEqual([]);

  // Pembanding: ketiga tanda itu memang ada di berkas aplikasi. zod baru diunduh saat meminta AI.
  await page.goto('/app/cilin');
  await page.getByRole('textbox').fill('halo');
  await page.keyboard.press('Enter');
  await expect.poll(terunduh).toEqual(TANDA);
});

test.describe('unduhan halaman gagal saat dibuka langsung', () => {
  test.use({ serviceWorkers: 'block' });

  for (const [alamat, modul, judul] of [
    ['/app/cekin', 'Cekin', /Cek kondisi usaha/],
    ['/app/cekin', 'Shell', /Cek kondisi usaha/],
    ['/app/catetin/riwayat', 'Riwayat', 'Riwayat'],
  ] as const) {
    test(`${alamat} tanpa ${modul} menawarkan Muat ulang, lalu pulih`, async ({ page }) => {
      const berkas = `**/assets/${modul}-*.js`;
      await page.route(berkas, (rute) => rute.abort());
      await page.goto(alamat);
      const galat = page.getByRole('alert');
      await expect(galat.getByRole('link', { name: 'Ke Beranda' })).toHaveAttribute('href', '/app');
      await page.unroute(berkas);
      await galat.getByRole('button', { name: 'Muat ulang' }).click();
      await expect(page.getByRole('main').getByRole('heading', { name: judul })).toBeVisible();
      await expect(galat).toHaveCount(0);
    });
  }

  test('tab demo yang gagal diunduh tidak menjatuhkan landing', async ({ page }) => {
    await page.route('**/assets/TabCekin-*.js', (rute) => rute.abort());
    await page.goto('/');
    const demo = page.locator('#demo');
    await demo.getByRole('tab', { name: 'Cekin' }).click();
    await expect(demo.getByRole('alert')).toContainText('Contoh ini gagal dimuat');
    await demo.getByRole('tab', { name: 'Catetin' }).click();
    await expect(demo.getByRole('button', { name: /tadi jual 20 es teh/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});
