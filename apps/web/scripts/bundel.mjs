/**
 * Isi JavaScript awal tiap halaman dan bundel 3D landing (SDD 5.5). Jalankan setiap kali menambah
 * dependensi: `npm run bundel -w @bantuin/web`. Memakai penganalisis bawaan Rolldown, dibangun di
 * folder sementara sehingga `dist/` tidak berubah. Batasnya dijaga `e2e/umum/pemuatan.spec.ts` dan
 * `e2e/toko.spec.ts`.
 */
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { bundleAnalyzerPlugin } from 'rolldown/experimental';
import { build } from 'vite';

const APLIKASI = ['main.tsx', 'app/Shell.tsx'];
const HALAMAN = {
  '/': ['main.tsx', 'routes/landing/Landing.tsx'],
  '/app': [...APLIKASI, 'routes/beranda/Beranda.tsx', 'routes/beranda/ringkasan.ts'],
  '/app/catetin': [...APLIKASI, 'routes/catetin/Catetin.tsx', 'routes/catetin/CatatChat.tsx'],
  '/app/cekin': [...APLIKASI, 'routes/cekin/Cekin.tsx', 'routes/cekin/muat.ts'],
  '/app/ramein': [...APLIKASI, 'routes/ramein/Ramein.tsx'],
  '/app/siapin': [...APLIKASI, 'routes/siapin/Siapin.tsx', 'routes/siapin/DaftarTujuan.tsx'],
  '/app/cilin': [...APLIKASI, 'routes/cilin/ChatCilin.tsx'],
};

const folder = mkdtempSync(join(tmpdir(), 'bantuin-bundel-'));
try {
  await build({
    root: fileURLToPath(new URL('..', import.meta.url)),
    logLevel: 'error',
    plugins: [bundleAnalyzerPlugin()],
    build: { outDir: folder },
  });
  const { chunks, modules } = JSON.parse(readFileSync(join(folder, 'analyze-data.json'), 'utf8'));
  // Chunk yang isinya hanya CSS tidak punya berkas JavaScript.
  const gzip = chunks.map(({ name }) => {
    const berkas = join(folder, name);
    return existsSync(berkas) ? gzipSync(readFileSync(berkas), { level: 9 }).length : 0;
  });
  const jalur = (i) => modules[i]?.path.replaceAll('\\', '/') ?? '';
  const kb = (bita) => (bita / 1000).toFixed(1).replace('.', ',');

  /** Semua chunk yang wajib ada sebelum halaman tampil: entri HTML, inti, dan impor statisnya. */
  const awal = (akar) => {
    const cari = (nama) => {
      const i = chunks.findIndex((c) => jalur(c.entryModule).endsWith(`src/${nama}`));
      if (i < 0) throw new Error(`Chunk untuk ${nama} tidak ditemukan`);
      return i;
    };
    const antre = [chunks.findIndex((c) => c.type === 'static-entry'), ...akar.map(cari)];
    const hasil = new Set();
    for (const i of antre) {
      if (hasil.has(i)) continue;
      hasil.add(i);
      for (const m of chunks[i].imports ?? [])
        if (m.type === 'static') antre.push(m.targetChunkIndex);
    }
    return [...hasil].filter((i) => gzip[i] > 0).sort((a, b) => gzip[b] - gzip[a]);
  };

  console.log('| Halaman | JavaScript awal (KB, gzip) | Berkas |\n|---|---|---|');
  for (const [alamat, akar] of Object.entries(HALAMAN)) {
    const isi = awal(akar);
    console.log(`| ${alamat} | ${kb(isi.reduce((n, i) => n + gzip[i], 0))} | ${isi.length} |`);
  }

  console.log('\n| Berkas awal landing | KB, gzip | Modul terbesar |\n|---|---|---|');
  for (const i of awal(HALAMAN['/'])) {
    const terbesar = [...chunks[i].moduleIndices]
      .sort((a, b) => modules[b].size - modules[a].size)
      .slice(0, 4)
      .map((m) =>
        jalur(m)
          .replace(/^(.*\/)?(node_modules|src)\//, '')
          .replace(/^\0/, ''),
      );
    const nama = chunks[i].name.replace(/^assets\//, '').replace(/-[\w-]{8}\.js$/, '');
    console.log(`| ${nama} | ${kb(gzip[i])} | ${terbesar.join(', ')} |`);
  }

  // Pekerja dibangun terpisah, jadi tidak ada di data penganalisis.
  console.log('\n| Bundel 3D landing, diunduh setelah poster | KB, gzip |\n|---|---|');
  for (const nama of readdirSync(join(folder, 'assets'))) {
    if (!/^(dunia|toko3d\.worker)-.*\.js$/.test(nama)) continue;
    const isi = readFileSync(join(folder, 'assets', nama));
    console.log(
      `| ${nama.replace(/-[\w-]{8}\.js$/, '')} | ${kb(gzipSync(isi, { level: 9 }).length)} |`,
    );
  }
} finally {
  rmSync(folder, { recursive: true, force: true });
}
