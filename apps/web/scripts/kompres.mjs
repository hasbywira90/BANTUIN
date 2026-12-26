/**
 * Membuat versi .br dan .gz dari aset teks setelah `vite build`.
 * Server tinggal mengirim berkas jadi (apps/api/src/middleware/statis.ts), tanpa kompresi per permintaan.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, gzipSync } from 'node:zlib';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));

for (const nama of readdirSync(dist, { recursive: true })) {
  if (!/\.(js|css|svg|webmanifest)$/.test(nama)) continue;
  const isi = readFileSync(join(dist, nama));
  writeFileSync(join(dist, `${nama}.br`), brotliCompressSync(isi));
  writeFileSync(join(dist, `${nama}.gz`), gzipSync(isi, { level: 9 }));
}
