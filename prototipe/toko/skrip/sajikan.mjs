/**
 * Peninjauan di satu alamat: aplikasi asli di `/`, prototype di `/prototipe/`, sehingga toko membaca
 * catatan yang dibuat di browser yang sama. Servernya server aplikasi (CSP dan kompresi sama), mode
 * demo. Butuh `npm run build` di akar repo lebih dulu.
 */
import { cpSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, gzipSync } from 'node:zlib';
import { penyediaNonaktif } from '../../../apps/api/dist/ai/provider.js';
import { createApp } from '../../../apps/api/dist/app.js';
import { muatKonfigurasi } from '../../../apps/api/dist/konfigurasi.js';

const di = (jalur) => fileURLToPath(new URL(jalur, import.meta.url));
const dist = di('../dist/');
cpSync(di('../../../apps/web/dist/'), dist, { recursive: true });
// Service worker aplikasi menjawab semua navigasi dengan halamannya sendiri, termasuk /prototipe/.
writeFileSync(join(dist, 'registerSW.js'), '');

const prototipe = readdirSync(join(dist, 'prototipe'), { recursive: true })
  .filter((nama) => /\.(js|css)$/.test(nama))
  .map((nama) => join('prototipe', nama));
for (const nama of ['registerSW.js', ...prototipe]) {
  const isi = readFileSync(join(dist, nama));
  writeFileSync(join(dist, `${nama}.br`), brotliCompressSync(isi));
  writeFileSync(join(dist, `${nama}.gz`), gzipSync(isi, { level: 9 }));
}

const port = Number(process.env.PORT ?? 4350);
const konfigurasi = muatKonfigurasi({ DEMO_MODE: 'true', NODE_ENV: 'production' });
const app = createApp({ konfigurasi, penyedia: penyediaNonaktif, direktoriWeb: dist, catat() {} });
createServer((req, res) => {
  // Nama aset memuat hash, nama halaman tidak: halaman lama menunjuk aset yang sudah terhapus.
  if (req.url.includes('.html')) res.setHeader('Cache-Control', 'no-cache');
  app(req, res);
}).listen(port, () => {
  console.log(`Laptop ini: http://localhost:${port}/prototipe/index.html`);
  for (const [jaringan, alamat] of Object.entries(networkInterfaces())) {
    const ip = alamat.find((a) => a.family === 'IPv4' && !a.internal);
    if (ip) console.log(`${jaringan}: http://${ip.address}:${port}/prototipe/index.html`);
  }
});
