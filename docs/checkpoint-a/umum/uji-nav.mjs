/* Jalankan sesudah pratinjau.mjs. Selalu gunakan profil browser sementara. */
/* global document, getComputedStyle, requestAnimationFrame, DOMMatrixReadOnly */
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';

const browser = await chromium.launch();
const ukuran = [
  [320, 568],
  [360, 800],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1280, 800],
  [1440, 900],
  [1920, 1080],
];

async function uji([width, height], diam = false) {
  const ponsel = width < 1024;
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: width <= 1024,
    isMobile: width <= 1024,
    reducedMotion: diam ? 'reduce' : 'no-preference',
  });
  const baris = page.locator('.nav-utama ul');
  const tab = baris.locator('a:visible');
  const aktif = baris.locator('a[aria-current="page"]:visible');
  const buka = async (rute) => {
    await page.goto('http://localhost:4321/app' + rute);
    await baris.waitFor();
  };
  const tekan = async (i) => {
    if (width <= 1024) await tab.nth(i).tap();
    else await tab.nth(i).click();
  };
  async function periksa(nama) {
    if (nama) await aktif.filter({ hasText: nama }).waitFor();
    assert.equal(await aktif.count(), nama ? 1 : 0);
    const hasil = await baris.evaluate(async (ul) => {
      await document.fonts.ready;
      const pill = () => getComputedStyle(ul, '::before');
      const tab = [...ul.querySelectorAll('a')].filter((a) => a.offsetWidth);
      const item = tab.find((a) => a.hasAttribute('aria-current'))?.getBoundingClientRect();
      await new Promise((resolve) => requestAnimationFrame(resolve));
      // Tunggu transisi penanda saja, tanpa menunggu animasi lain di halaman.
      await Promise.all(ul.getAnimations({ subtree: true }).map((a) => a.finished));
      const g = pill();
      return {
        jumlah: tab.length,
        sentuh: tab.every((a) => a.offsetWidth >= 44 && a.offsetHeight >= 44),
        luapan: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        gerak: g.transitionDuration,
        pusat: item ? item.left + item.width / 2 : null,
        indikator:
          g.transform === 'none'
            ? null
            : ul.getBoundingClientRect().left +
              parseFloat(g.left) +
              new DOMMatrixReadOnly(g.transform).m41 +
              parseFloat(g.width) / 2,
      };
    });
    assert.equal(hasil.jumlah, ponsel ? 5 : 6);
    assert.ok(hasil.sentuh);
    assert.equal(hasil.luapan, 0);
    if (ponsel && nama) {
      assert.equal(hasil.gerak, diam ? '0s' : '0.25s');
      assert.ok(hasil.indikator !== null && Math.abs(hasil.indikator - hasil.pusat) < 1);
    } else assert.equal(hasil.indikator, null);
  }
  try {
    await buka('');
    await periksa('Beranda');
    const awal = await baris.elementHandle();
    const kotak = await baris.boundingBox();
    await tekan(3);
    await periksa('Siapin');
    await page.goBack();
    await periksa('Beranda');
    await page.goForward();
    await periksa('Siapin');
    await tekan(4);
    await tekan(2);
    await tekan(1);
    await periksa('Catetin');
    assert.ok(await baris.evaluate((ul, lama) => ul === lama, awal));
    assert.deepEqual(await baris.boundingBox(), kotak);
    await page.reload();
    await periksa('Catetin');
    await buka('/catetin/laporan');
    await periksa('Catetin');
    await buka('/siapin/ringkasan');
    await periksa('Siapin');
    await buka('/cekin');
    await periksa(null);
    await buka('/pengaturan');
    await periksa(ponsel ? null : 'Pengaturan');
  } finally {
    await page.close();
  }
}

try {
  for (const layar of ukuran) await uji(layar);
  await uji([390, 844], true);
} finally {
  await browser.close();
}
