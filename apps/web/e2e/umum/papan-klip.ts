import { expect, type BrowserContext, type Page } from '@playwright/test';

/**
 * Dipanggil sebelum halaman dibuka. Chromium butuh izin agar `navigator.clipboard` yang diuji.
 * WebKit untuk Windows menjawab `writeText` berhasil tanpa menulis apa pun, di halaman kosong
 * sekalipun, jadi di sana yang diuji cara lamanya. Safari sungguhan diperiksa di iPhone.
 */
export async function siapkanSalin(context: BrowserContext, mesin: string) {
  if (mesin === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  else if (process.platform === 'win32')
    await context.addInitScript(() =>
      Object.defineProperty(navigator, 'clipboard', { value: undefined }),
    );
}

/** Tempel ke kolom sementara, lalu cocokkan dengan teks di layar agar sisa salinan lama ketahuan. */
export async function pastikanTersalin(page: Page, teks: string) {
  await page.evaluate(() => {
    const kolom = document.createElement('textarea');
    kolom.id = 'uji-tempel';
    document.body.append(kolom);
    kolom.focus();
  });
  await page.keyboard.press('ControlOrMeta+V');
  const isi = await page.locator('#uji-tempel').inputValue();
  await page.evaluate(() => document.getElementById('uji-tempel')?.remove());
  const rapi = (s: string) => s.replace(/\s+/g, ' ').trim();
  expect(rapi(isi)).toBe(rapi(teks));
}
