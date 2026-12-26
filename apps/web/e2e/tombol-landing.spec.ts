import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/** Landing page UMKM karangan di situs lain, dengan gaya navbar yang umum. */
const LANDING = 'https://toko-contoh.test/';

test('tombol di landing page UMKM: hanya tampil untuk pemilik dan membuka catatannya', async ({
  page,
  context,
  browser,
}) => {
  await page.goto('/app/pengaturan');
  await page.getByRole('button', { name: 'Lihat cara pasang' }).click();
  const sheet = page.getByRole('dialog', { name: 'Pasang tombol Kelola usaha' });
  await expect(sheet).toBeVisible();
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? ''))).toEqual(
    [],
  );
  const kode = await sheet.getByLabel('Kode tombol').innerText();

  const html = `<!doctype html><style>nav a { display: flex }</style>
    <nav><a href="#menu">Menu</a>${kode}</nav><h1>Toko Contoh</h1>`;
  const sajikan = (c: typeof context) =>
    c.route(`${LANDING}**`, (r) => r.fulfill({ contentType: 'text/html', body: html }));

  await sajikan(context);
  await page.goto(`${LANDING}#kelola-usaha`);
  await expect(page.getByRole('link', { name: 'Kelola usaha' })).toBeVisible();
  await page.goto(LANDING);
  await page.getByRole('link', { name: 'Kelola usaha' }).click();
  await expect(page).toHaveURL(/localhost:\d+\/app$/);

  const pengunjung = await browser.newContext();
  await sajikan(pengunjung);
  const lain = await pengunjung.newPage();
  await lain.goto(LANDING);
  await expect(lain.getByRole('link', { name: 'Menu' })).toBeVisible();
  await expect(lain.getByRole('link', { name: 'Kelola usaha' })).toBeHidden();
  await pengunjung.close();
});
