import { networkInterfaces } from 'node:os';
import { expect, test } from '@playwright/test';
import { pastikanTersalin } from './papan-klip.js';

/** Alamat yang dibuka HP di Wi-Fi yang sama: http biasa, tanpa fitur khusus HTTPS. */
const ip = Object.values(networkInterfaces())
  .flat()
  .find((a) => a?.family === 'IPv4' && !a.internal)?.address;

test.describe('lewat http://alamat-wifi', () => {
  test.skip(!ip, 'Komputer ini tidak terhubung ke jaringan.');

  const alamat = (jalur: string, baseURL?: string) => {
    const url = new URL(jalur, baseURL);
    url.hostname = ip!;
    return url.href;
  };

  test('catatan tersimpan dan mikrofon tidak ditawarkan', async ({ page, baseURL }) => {
    await page.goto(alamat('/app/catetin', baseURL));
    expect(await page.evaluate(() => window.isSecureContext)).toBe(false);
    const utama = page.getByRole('main');
    await utama
      .getByLabel('Ketik transaksi')
      .fill('tadi jual 20 es teh 5 ribuan, beli gula 30 ribu');
    await expect(utama.getByRole('button', { name: 'Bicara' })).toHaveCount(0);
    await utama.getByRole('button', { name: 'Kirim' }).click();
    await page.getByRole('button', { name: 'Simpan 2 transaksi' }).click();
    await expect(
      page.getByRole('status').filter({ hasText: 'Beres! Sudah kucatat.' }),
    ).toBeVisible();
    await page.goto(alamat('/app/catetin/riwayat', baseURL));
    await expect(utama.getByText('es teh').first()).toBeVisible();
  });

  test('landing tampil dan tombol Salin mengisi papan klip', async ({ page, baseURL }) => {
    await page.goto(alamat('/', baseURL));
    const demo = page.locator('#demo');
    await demo.getByRole('tab', { name: 'Ramein' }).click();
    await demo.getByRole('button', { name: 'Keripik singkong' }).click();
    await demo.getByRole('button', { name: 'Salin' }).first().click();
    await expect(demo.getByRole('button', { name: 'Tersalin' })).toBeVisible();
    const caption = await demo.getByRole('tabpanel').locator('li p').first().textContent();
    await pastikanTersalin(page, caption!);
  });
});
