/** Aplikasi Express BANTUIN: proxy AI tanpa status (SDD 2, ADR-002). */
import { readFileSync } from 'node:fs';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { AIProvider } from './ai/provider.js';
import type { Konfigurasi } from './konfigurasi.js';
import { EntriKb, entriTampil, muatKb } from '@bantuin/shared';
import { AnggaranHarian } from './middleware/anggaran.js';
import { BATAS_AI_PER_MENIT, BATAS_API_PER_MENIT, batasLaju } from './middleware/batas-laju.js';
import { jalurTidakDikenal, penanganGalat } from './middleware/galat.js';
import { logAkses, pencatatKonsol, type Pencatat } from './middleware/log.js';
import { sajikanWeb } from './middleware/statis.js';
import { ruteSemuaAI } from './routes/index.js';
import { ruteHealth } from './routes/umum/health.js';

export interface DepsApp {
  konfigurasi: Konfigurasi;
  penyedia: AIProvider;
  catat?: Pencatat;
  kb?: readonly EntriKb[];
  /** Jam untuk anggaran harian (diganti di uji). */
  sekarang?: () => number;
  direktoriWeb?: string;
}

function bacaVersi(): string {
  const url = new URL('../package.json', import.meta.url);
  return (JSON.parse(readFileSync(url, 'utf8')) as { version: string }).version;
}

/** CSP awal SDD 11. */
const CSP = {
  defaultSrc: ["'self'"],
  scriptSrc: ["'self'"],
  styleSrc: ["'self'"],
  imgSrc: ["'self'", 'data:'],
  fontSrc: ["'self'"],
  connectSrc: ["'self'"],
  objectSrc: ["'none'"],
  baseUri: ["'self'"],
  frameAncestors: ["'none'"],
  // Bawaan helmet memaksa semua berkas lewat HTTPS, sehingga aplikasi kosong di http://alamat-wifi.
  // Semua berkas sudah satu asal dengan halamannya, jadi di HTTPS perintah ini tidak menambah apa pun.
  upgradeInsecureRequests: null,
};

export function createApp(deps: DepsApp): Express {
  const { konfigurasi, penyedia } = deps;
  const app = express();
  app.disable('x-powered-by');
  // Di balik proxy hosting, batas laju membaca IP asli (SDD 11).
  app.set('trust proxy', 1);

  app.use(logAkses(deps.catat ?? pencatatKonsol));
  app.use(helmet({ contentSecurityPolicy: { directives: CSP } }));
  app.use(
    '/api',
    cors({ origin: konfigurasi.asalDiizinkan.length ? konfigurasi.asalDiizinkan : false }),
  );
  app.use('/api', batasLaju(BATAS_API_PER_MENIT));
  app.use('/api/ai', batasLaju(BATAS_AI_PER_MENIT));

  app.use(
    '/api',
    ruteHealth({
      ok: true,
      versi: bacaVersi(),
      mode: konfigurasi.modeDemo ? 'demo' : 'live',
      penyedia: konfigurasi.modeDemo ? 'demo' : penyedia.nama,
    }),
  );
  app.use(
    '/api/ai',
    ruteSemuaAI(
      {
        penyedia,
        modeDemo: konfigurasi.modeDemo,
        anggaran: new AnggaranHarian(konfigurasi.anggaranHarian, deps.sekarang),
      },
      // Di produksi, draf yang belum diverifikasi tim tidak boleh jadi bahan jawaban (ADR-017).
      entriTampil(deps.kb ?? EntriKb.array().parse(muatKb()), {
        pengembangan: !konfigurasi.produksi,
      }),
    ),
  );
  app.use('/api', jalurTidakDikenal);

  if (konfigurasi.produksi) {
    const web = sajikanWeb(deps.direktoriWeb);
    if (web) app.use(web);
  }

  app.use(penanganGalat);
  return app;
}
