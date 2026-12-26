import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/**
 * Landing page UMKM karangan di situs lain. Disajikan server sungguhan di 127.0.0.1, karena Chrome
 * melarang halaman dari alamat publik memuat skrip dari `localhost`.
 */
async function sajikan(html: string) {
  const server = createServer((_, res) => res.setHeader('Content-Type', 'text/html').end(html));
  await new Promise<void>((siap) => server.listen(0, '127.0.0.1', siap));
  const alamat = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
  return { alamat, tutup: () => server.close() };
}

test('tombol di landing page UMKM: hanya tampil untuk pemilik dan membuka catatannya', async ({
  page,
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

  // Navbar umum: di layar kecil tautannya disembunyikan, tanpa menu pengganti.
  const html = `<!doctype html><meta name="viewport" content="width=device-width">
    <style>nav { display: flex; gap: 16px } @media (max-width: 600px) { nav a { display: none } }</style>
    <nav><a href="#menu">Menu</a><a href="#kontak">Kontak</a></nav><h1>Toko Contoh</h1>${kode}`;
  const { alamat: LANDING, tutup } = await sajikan(html);
  await page.goto(`${LANDING}#kelola-usaha`);
  const tombol = page.getByRole('link', { name: 'Kelola usaha' });
  await expect(tombol).toBeVisible();
  await expect(tombol).toHaveCSS('position', 'fixed');
  await expect(page).toHaveURL(LANDING);
  // Di layar lebar tombolnya di dalam menu, dan yang melayang hilang.
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.locator('nav').getByRole('link', { name: 'Kelola usaha' })).toBeVisible();
  await expect(tombol).toHaveCount(1);
  await page.goto(LANDING);
  await tombol.click();
  await expect(page).toHaveURL(/localhost:\d+\/app$/);

  const pengunjung = await browser.newContext();
  const lain = await pengunjung.newPage();
  const plugin = lain.waitForResponse('**/pasang.js');
  await lain.goto(LANDING, { waitUntil: 'load' });
  expect((await plugin).ok()).toBe(true);
  await expect(lain.getByRole('heading', { name: 'Toko Contoh' })).toBeVisible();
  await expect(lain.locator('nav a')).toHaveText(['Menu', 'Kontak']);
  await expect(lain.getByText('Kelola usaha')).toHaveCount(0);
  await pengunjung.close();
  tutup();
});
