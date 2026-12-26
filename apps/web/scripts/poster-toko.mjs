/**
 * Memotret adegan 3D hero menjadi posternya (design-brief 5.1). Jalankan setiap kali adegannya
 * berubah: `npm run poster -w @bantuin/web` (butuh `npx playwright install chromium`).
 * Digambar dua kali lebih besar lalu dikecilkan, supaya tepinya halus.
 */
/* global document, OffscreenCanvas */
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const akar = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
mkdirSync(akar('src/aset/toko'), { recursive: true });

const server = await createServer({
  root: akar(''),
  logLevel: 'error',
  server: { port: 5199, watch: null, hmr: false },
});
await server.listen();
const browser = await chromium.launch({ args: process.argv.slice(2) });
try {
  const halaman = await browser.newPage();
  await halaman.goto(server.resolvedUrls.local[0]);
  for (const lebar of [800, 1440]) {
    const isi = await halaman.evaluate(async (w) => {
      const { buatDunia } = await import('/src/components/landing/toko/dunia.ts');
      await document.fonts.load('800 20px "Plus Jakarta Sans"');
      const h = Math.round(w / 1.2);
      const besar = new OffscreenCanvas(w * 2, h * 2);
      const gl = besar.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true });
      await buatDunia(besar, gl).siapkan({ w, h, dpr: 2 });
      const kecil = new OffscreenCanvas(w, h);
      const c = kecil.getContext('2d');
      c.imageSmoothingQuality = 'high';
      c.drawImage(besar, 0, 0, w, h);
      const gambar = await kecil.convertToBlob({ type: 'image/webp', quality: 0.6 });
      return [...new Uint8Array(await gambar.arrayBuffer())];
    }, lebar);
    writeFileSync(akar(`src/aset/toko/toko-${lebar}.webp`), Buffer.from(isi));
    console.log(`toko-${lebar}.webp: ${(isi.length / 1000).toFixed(1)} KB`);
  }
} finally {
  await browser.close();
  await server.close();
}
