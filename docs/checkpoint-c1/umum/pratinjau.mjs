/** Server tinjauan C1. Penggantian komponen hanya berlaku pada dua build yang terisolasi. */
import { resolve } from 'node:path';
import { log } from 'node:console';
import { readdirSync } from 'node:fs';
import { argv } from 'node:process';
import express from 'express';
import { build } from 'vite';
import { createApp } from '../../../apps/api/dist/app.js';
import { penyediaNonaktif } from '../../../apps/api/dist/ai/provider.js';
import { muatKonfigurasi } from '../../../apps/api/dist/konfigurasi.js';

const dok = resolve(import.meta.dirname, '..');
const akar = resolve(dok, '../..');
const web = resolve(akar, 'apps/web');
const hasil = (arah) => resolve(akar, 'test-results/checkpoint-c1/dist', arah);
const opsi = [
  ['a', 4323],
  ['b', 4324],
];

for (const [arah, port] of opsi) {
  if (!argv.includes('--serve')) {
    await build({
      root: web,
      logLevel: 'warn',
      build: { outDir: hasil(arah), emptyOutDir: true },
      plugins: [
        {
          name: 'pratinjau-c1',
          enforce: 'pre',
          resolveId(id, asal) {
            if (asal?.endsWith('/app/router.tsx') && id === '../routes/beranda/Beranda.js') {
              return resolve(dok, 'beranda', arah + '.tsx');
            }
            if (
              asal?.endsWith('/routes/landing/Landing.tsx') &&
              id === '../../components/landing/Hero.js'
            ) {
              return resolve(dok, 'landing', arah + '.tsx');
            }
          },
        },
      ],
    });
  }
  if (!argv.includes('--build')) {
    const app = createApp({
      konfigurasi: muatKonfigurasi({ DEMO_MODE: 'true', NODE_ENV: 'production' }),
      penyedia: penyediaNonaktif,
      direktoriWeb: hasil(arah),
      catat: () => {},
    });
    app.listen(port, '127.0.0.1');
  }
}
if (!argv.includes('--build')) {
  const review = express();
  const aset = resolve(hasil('a'), 'assets');
  const dasar = readdirSync(aset).find((nama) => /^index-.*\.css$/.test(nama));
  review.get('/', (_req, res) => res.sendFile(resolve(dok, 'umum/tinjau.html')));
  review.get('/dasar.css', (_req, res) => res.sendFile(resolve(aset, dasar)));
  review.use('/bukti', express.static(resolve(dok, 'bukti')));
  review.use('/assets', express.static(aset));
  review.listen(4322, '127.0.0.1', () => log('C1 · http://localhost:4322'));
}
