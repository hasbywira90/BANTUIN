// Hanya untuk ulasan lokal setelah npm run build. Tidak menulis ke dist atau membaca .env.
import express from 'express';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { argv } from 'node:process';
import { createApp } from '../../../apps/api/dist/app.js';
import { penyediaNonaktif } from '../../../apps/api/dist/ai/provider.js';
import { muatKonfigurasi } from '../../../apps/api/dist/konfigurasi.js';

const diSini = (nama) => resolve(import.meta.dirname, nama);
const web = diSini('../../../apps/web');
const dist = resolve(web, 'dist');
const dasar = readFileSync(resolve(dist, 'index.html'), 'utf8');
const gaya = dasar.match(/<link rel="stylesheet"[^>]+>/)[0];

// Asal terpisah untuk IndexedDB. Jangan daftarkan service worker di asal pratinjau.
const lokal = dasar.replace(/<script id="vite-plugin-pwa:register-sw".*?<\/script>/, '');
const kontrol = argv.includes('--kontrol');
const halaman = lokal.replace(
  '</head>',
  '<link rel="stylesheet" href="/nav.css"><script type="module" src="/nav.js"></script></head>',
);
const tinjau = readFileSync(diSini('tinjau.html'), 'utf8').replace('<!-- gaya aplikasi -->', gaya);

const app = express();
app.disable('x-powered-by');
app.get('/tinjau', (_req, res) => res.send(tinjau));
app.get('/', (_req, res) => res.send(lokal));
app.get(['/app', '/app/*rute'], (_req, res) => res.send(kontrol ? lokal : halaman));
for (const nama of ['nav.css', 'nav.js', 'tinjau.css', 'tinjau.js']) {
  app.get('/' + nama, (_req, res) => res.sendFile(diSini(nama)));
}
app.get('/cilin.svg', (_req, res) => res.sendFile(resolve(web, 'src/aset/cilin/cilin-senang.svg')));
app.use('/bukti', express.static(diSini('../bukti')));
app.use(express.static(dist, { index: false }));
app.use(
  createApp({ konfigurasi: muatKonfigurasi({ DEMO_MODE: 'true' }), penyedia: penyediaNonaktif }),
);
app.listen(kontrol ? 4324 : 4321, '127.0.0.1');
