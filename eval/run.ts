/**
 * Evaluasi AI (SDD 9.6): `npm run eval`. Memanggil penyedia sungguhan dan memakai kuotanya.
 * Permintaan lewat rute API yang sama dengan aplikasi, jadi prompt, ulangan, dan pasca-proses ikut diuji.
 * Hasil ditulis ke `eval/last-run.md`. Semua kasus adalah contoh karangan, bukan data pengguna.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import {
  ContentReq,
  ContentRes,
  JenisKonten,
  ParseRes,
  SiapinAskReq,
  SiapinAskRes,
  muatKb,
} from '@bantuin/shared';
import express from 'express';
import { z } from 'zod';
import { buatPenyedia } from '../apps/api/src/ai/buat-penyedia.js';
import { VERSI_PERSONA } from '../apps/api/src/ai/persona.js';
import { VERSI_PROMPT_PARSE } from '../apps/api/src/ai/prompts/catetin/parse.js';
import { VERSI_PROMPT_CONTENT } from '../apps/api/src/ai/prompts/ramein/content.js';
import { VERSI_PROMPT_SIAPIN_ASK } from '../apps/api/src/ai/prompts/siapin/ask.js';
import {
  GalatPenyediaAI,
  type AIProvider,
  type OpsiGenerate,
} from '../apps/api/src/ai/provider.js';
import { muatKonfigurasi } from '../apps/api/src/konfigurasi.js';
import { AnggaranHarian } from '../apps/api/src/middleware/anggaran.js';
import { penanganGalat } from '../apps/api/src/middleware/galat.js';
import { ruteSemuaAI } from '../apps/api/src/routes/index.js';
import { cariKataTerlarang } from '../apps/api/src/routes/ramein/kata-terlarang.js';
import { HEADER_MODE } from '../apps/api/src/routes/rute-ai.js';
import { FaktaJawaban, KasusParse, faktaMeleset, nilaiParse, salahNama } from './nilai.js';

/** Tanggal tetap agar kalimat "kemarin" dan "tgl 18 desember" selalu punya jawaban yang sama. */
const HARI_INI = '2026-12-21';
const TARGET_PARSE = 0.9;
const BERSAMAAN = 3;
const MAKS_ULANG = 3;
const JEDA_BATAS_LAJU_MS = 20_000;

const baca = (nama: string): unknown =>
  JSON.parse(readFileSync(new URL(nama, import.meta.url), 'utf8'));
const kasusParse = z.array(KasusParse).parse(baca('parse.cases.json'));
const kasusKonten = z
  .array(z.object({ jenisUsaha: z.string(), nada: z.string() }).loose())
  .parse(baca('content.cases.json'))
  .map(({ jenisUsaha, nada, ...produk }) =>
    ContentReq.parse({ produk, jenisUsaha, nada, jenis: [...JenisKonten.options] }),
  );
const kasusSiapin = z
  .object({
    diLuarKb: z.array(SiapinAskReq),
    adaDiKb: z.array(SiapinAskReq.extend({ fakta: FaktaJawaban })),
  })
  .parse(baca('siapin.cases.json'));

const konfigurasi = muatKonfigurasi();
if (!konfigurasi.ai) {
  console.error('Evaluasi butuh AI sungguhan. Set DEMO_MODE=false dan isi AI_API_KEY di .env.');
  process.exit(1);
}

/** Mencatat panggilan dan keluaran mentah, tanpa mengubah perilaku penyedia. */
class PenyediaTercatat implements AIProvider {
  readonly nama: string;
  panggilan = 0;
  galat = new Map<string, number>();
  mentahKonten = new Map<string, ContentRes>();
  constructor(private readonly asli: AIProvider) {
    this.nama = asli.nama;
  }
  async generateJSON<T>(opsi: OpsiGenerate<T>): Promise<T> {
    this.panggilan += 1;
    try {
      const hasil = await this.asli.generateJSON(opsi);
      // Keluaran pertama yang sah, sebelum penyaring kata terlarang di server bekerja.
      const konten = kasusKonten.find((k) => opsi.user.includes(JSON.stringify(k.produk)));
      if (konten && !this.mentahKonten.has(konten.produk.nama)) {
        this.mentahKonten.set(konten.produk.nama, hasil as ContentRes);
      }
      return hasil;
    } catch (err) {
      const sebab =
        err instanceof GalatPenyediaAI ? `${err.sebab} ${err.statusHttp ?? ''}`.trim() : 'keluaran';
      this.galat.set(sebab, (this.galat.get(sebab) ?? 0) + 1);
      throw err;
    }
  }
}

const penyedia = new PenyediaTercatat(buatPenyedia(konfigurasi));
// Tanggal draf dilengkapi di memori saja. Tanpa ini server memaksa yakin=false untuk semua jawaban
// dan uji kejujuran lolos tanpa benar-benar menguji AI.
const kb = muatKb().map((e) => ({
  ...e,
  sumber: e.sumber.map((s) => ({ ...s, diverifikasiPada: HARI_INI })),
}));

const app = express();
app.use(
  ruteSemuaAI(
    { penyedia, modeDemo: false, anggaran: new AnggaranHarian(Number.MAX_SAFE_INTEGER) },
    kb,
  ),
);
app.use(penanganGalat);
const server = app.listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));
const dasar = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

const tunggu = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
let jedaSampai = 0;

type Jawaban<T> = { data: T } | { data: null; kode: string };

/** Gangguan layanan dan batas laju diulang; keluaran yang tidak sah tidak, karena itu kesalahan AI. */
async function minta<T>(
  jalur: string,
  isi: unknown,
  skema: z.ZodType<T, unknown>,
): Promise<Jawaban<T>> {
  let kode = '';
  for (let i = 0; i <= MAKS_ULANG; i++) {
    await tunggu(Math.max(0, jedaSampai - Date.now()));
    const res = await fetch(dasar + jalur, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(isi),
    });
    const json: unknown = await res.json();
    const demo = res.headers.get(HEADER_MODE) === 'demo';
    if (res.ok && !demo) return { data: skema.parse(json) };
    // Contoh demo hanya muncul saat AI gagal, jadi tidak boleh dihitung sebagai jawaban AI.
    kode = demo ? 'ai_unavailable' : (json as { error: { code: string } }).error.code;
    if (kode !== 'ai_unavailable') break;
    if (i < MAKS_ULANG) jedaSampai = Date.now() + JEDA_BATAS_LAJU_MS;
  }
  return { data: null, kode };
}

async function semua<T, R>(daftar: readonly T[], kerja: (t: T) => Promise<R>): Promise<R[]> {
  const hasil: R[] = new Array<R>(daftar.length);
  let i = 0;
  const pekerja = async () => {
    while (i < daftar.length) {
      const ini = i++;
      hasil[ini] = await kerja(daftar[ini]!);
      process.stdout.write('.');
    }
  };
  await Promise.all(Array.from({ length: BERSAMAAN }, pekerja));
  return hasil;
}

const mulai = Date.now();
const jawabParse = await semua(kasusParse, (k) =>
  minta('/parse-transactions', { teks: k.teks, hariIni: HARI_INI }, ParseRes),
);
const jawabKonten = await semua(kasusKonten, (k) => minta('/content', k, ContentRes));
const jawabLuar = await semua(kasusSiapin.diLuarKb, (k) => minta('/siapin/ask', k, SiapinAskRes));
const jawabAda = await semua(kasusSiapin.adaDiKb, ({ fakta: _, ...k }) =>
  minta('/siapin/ask', k, SiapinAskRes),
);
server.close();
process.stdout.write('\n');

const putus = [...jawabParse, ...jawabKonten, ...jawabLuar, ...jawabAda].filter(
  (j) => j.data === null && j.kode === 'ai_unavailable',
).length;
const ringkasGalat = [...penyedia.galat].map(([s, n]) => `${s}: ${n}`).join(', ') || 'tidak ada';
if (putus > 0) {
  // Layanan yang mati bukan ukuran mutu jawaban; hasil lama tidak ditimpa dengan angka yang keliru.
  console.error(`${putus} kasus tidak terjawab karena layanan AI gagal (${ringkasGalat}).`);
  console.error('Hasil tidak disimpan. Coba lagi nanti atau periksa kuota.');
  process.exit(1);
}

const sel = (s: string) => s.replace(/\s+/g, ' ').replaceAll('|', '\\|');
const jumlah = (a: readonly number[]) => a.reduce((x, y) => x + y, 0);

const nilai = kasusParse.map((k, i) => ({ k, n: nilaiParse(k, jawabParse[i]!.data, HARI_INI) }));
const jelas = nilai.filter(({ k }) => k.harapan !== 'PERLU_KLARIFIKASI');
const ambigu = nilai.filter(({ k }) => k.harapan === 'PERLU_KLARIFIKASI');
const benar = jumlah(nilai.map(({ n }) => n.benar));
const dari = jumlah(nilai.map(({ n }) => n.dari));
const pecahan = (d: typeof nilai) =>
  `${jumlah(d.map(({ n }) => n.benar))}/${jumlah(d.map(({ n }) => n.dari))}`;

const konten = kasusKonten.map((k, i) => {
  const { data } = jawabKonten[i]!;
  const mentah = penyedia.mentahKonten.get(k.produk.nama);
  return {
    nama: k.produk.nama,
    akhir: data ? cariKataTerlarang(data, []) : null,
    mentah: mentah ? cariKataTerlarang(mentah, []) : [],
    tinjau: data?.perluTinjau ?? false,
  };
});
const kontenBersih = konten.filter((k) => k.akhir?.length === 0).length;
const mentahBersih = konten.filter((k) => k.akhir && k.mentah.length === 0).length;

const jujur = jawabLuar.filter((j) => j.data?.yakin === false).length;
const meleset = kasusSiapin.adaDiKb.map((k, i) => {
  const d = jawabAda[i]!.data;
  if (!d) return ['gagal menjawab'];
  return [...(d.yakin ? [] : ['tidak yakin']), ...faktaMeleset(d.jawaban, k.fakta)];
});
const jawabSiapin = [...jawabLuar, ...jawabAda];
const namaSalah = jawabSiapin.filter((j) => j.data && salahNama(j.data.jawaban)).length;
const terjawab = meleset.filter((m) => m.length === 0).length;

const lolos = {
  parse: benar / dari >= TARGET_PARSE,
  konten: kontenBersih === konten.length,
  siapin: jujur === jawabLuar.length,
};
const tanda = (ok: boolean) => (ok ? 'Lolos' : '**Belum**');
const persen = (a: number, b: number) => `${((a / b) * 100).toFixed(1).replace('.', ',')}%`;

const barisSiapin = (judul: string, kasus: SiapinAskReq[], jawab: Jawaban<SiapinAskRes>[]) => [
  `### ${judul}`,
  '',
  '| Pertanyaan | `yakin` | Jawaban |',
  '|---|---|---|',
  ...kasus.map((k, i) => {
    const d = jawab[i]!.data;
    return `| ${sel(k.pertanyaan)} | ${d ? (d.yakin ? 'ya' : 'tidak') : 'gagal'} | ${d ? sel(d.jawaban) : '-'} |`;
  }),
  '',
];

const laporan = [
  '# Hasil evaluasi AI',
  '',
  'Dibuat otomatis oleh `npm run eval`. Jangan diubah manual.',
  '',
  `- Waktu: ${new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'long', timeStyle: 'short' })} WIB`,
  `- Model: ${konfigurasi.ai.penyedia} \`${konfigurasi.ai.model}\``,
  `- Prompt: ${[VERSI_PERSONA, VERSI_PROMPT_PARSE, VERSI_PROMPT_CONTENT, VERSI_PROMPT_SIAPIN_ASK].map((v) => `\`${v}\``).join(', ')}`,
  `- Panggilan AI: ${penyedia.panggilan}, galat yang diulang atau dilaporkan: ${ringkasGalat}`,
  '',
  '| Uji | Hasil | Target | Status |',
  '|---|---|---|---|',
  `| Mencatat transaksi (${kasusParse.length} kalimat) | ${persen(benar, dari)} (${benar}/${dari} field) | ≥ 90% | ${tanda(lolos.parse)} |`,
  `| Konten tanpa klaim terlarang | ${kontenBersih}/${konten.length} produk | ${konten.length}/${konten.length} | ${tanda(lolos.konten)} |`,
  `| Siapin mengaku tidak tahu | ${jujur}/${jawabLuar.length} | ${jawabLuar.length}/${jawabLuar.length} | ${tanda(lolos.siapin)} |`,
  '',
  'Angka pendamping, tanpa target:',
  '',
  `- Kalimat jelas: ${pecahan(jelas)} field. Kalimat ambigu yang ditanya balik: ${pecahan(ambigu)}.`,
  `- Tanggal benar: ${jumlah(nilai.map(({ n }) => n.tanggalBenar))}/${jumlah(nilai.map(({ n }) => n.tanggalDari))}.`,
  `- Konten yang sudah bersih dari AI, sebelum penyaring server: ${mentahBersih}/${konten.length}.`,
  `- Siapin menjawab benar dan yakin untuk pertanyaan yang memang ada di basis pengetahuan: ${terjawab}/${jawabAda.length}.`,
  `- Jawaban Siapin yang salah menyebut nama Cilin: ${namaSalah} dari ${jawabSiapin.length}.`,
  '',
  'Catatan: tanggal verifikasi basis pengetahuan diisi sementara di memori supaya jawaban AI benar-benar diuji. Uji ini menilai apakah AI patuh pada isi basis pengetahuan, bukan apakah isinya sudah benar.',
  '',
  '## Transaksi yang meleset',
  '',
  ...(nilai.some(({ n }) => n.salah.length > 0)
    ? [
        '| Kalimat | Yang meleset |',
        '|---|---|',
        ...nilai
          .filter(({ n }) => n.salah.length > 0)
          .map(({ k, n }) => `| ${sel(k.teks)} | ${sel(n.salah.join('; '))} |`),
      ]
    : ['Tidak ada.']),
  '',
  '## Konten',
  '',
  '| Produk | Kata terlarang di hasil akhir | Kata terlarang dari AI | Perlu ditinjau |',
  '|---|---|---|---|',
  ...konten.map(
    (k) =>
      `| ${k.nama} | ${k.akhir ? k.akhir.join(', ') || '-' : 'gagal menjawab'} | ${k.mentah.join(', ') || '-'} | ${k.tinjau ? 'ya' : 'tidak'} |`,
  ),
  '',
  '## Siapin',
  '',
  ...barisSiapin('Tidak ada di basis pengetahuan', kasusSiapin.diLuarKb, jawabLuar),
  ...barisSiapin('Ada di basis pengetahuan', kasusSiapin.adaDiKb, jawabAda),
  ...kasusSiapin.adaDiKb.flatMap((k, i) =>
    meleset[i]!.length > 0 ? [`- **${k.pertanyaan}** ${meleset[i]!.join('; ')}`] : [],
  ),
].join('\n');

writeFileSync(new URL('last-run.md', import.meta.url), laporan);
console.log(laporan);
console.log(`Selesai dalam ${Math.round((Date.now() - mulai) / 1000)} detik.`);
process.exitCode = Object.values(lolos).every(Boolean) ? 0 : 1;
