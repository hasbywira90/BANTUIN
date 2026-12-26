/** Penilaian evaluasi AI (SDD 9.6). Fungsi murni, diuji di `apps/api/src/__tests__/inti/eval.test.ts`. */
import { hitungTotalDariTeks, tambahHari, type ParseRes } from '@bantuin/shared';
import { z } from 'zod';

/** Nilai yang sama-sama benar ditulis sebagai beberapa pilihan (mis. "gas 3 kg": 1 atau 3). */
export const HarapanTransaksi = z.object({
  tipe: z.enum(['masuk', 'keluar']),
  item: z.array(z.string()).min(1),
  jumlah: z.array(z.number()).min(1),
  total: z.number().int(),
  pribadi: z.boolean(),
  /** Selisih hari dari `hariIni`; bawaan 0. */
  tanggalOffset: z.number().int().default(0),
});
export type HarapanTransaksi = z.infer<typeof HarapanTransaksi>;

export const KasusParse = z.object({
  teks: z.string(),
  harapan: z.union([z.literal('PERLU_KLARIFIKASI'), z.array(HarapanTransaksi).min(1)]),
});
export type KasusParse = z.infer<typeof KasusParse>;

/** Field yang dihitung untuk target ≥ 90% (PRD 3.3). Tanggal dilaporkan terpisah. */
export const FIELD = ['tipe', 'item', 'jumlah', 'total', 'pribadi'] as const;
export type Field = (typeof FIELD)[number];

export interface NilaiParse {
  benar: number;
  dari: number;
  tanggalBenar: number;
  tanggalDari: number;
  /** Penjelasan singkat tiap yang meleset. */
  salah: string[];
}

/** Pertanyaan yang jawabannya ada di basis pengetahuan, beserta fakta yang wajib benar. */
export const FaktaJawaban = z.object({
  /** Tiap kelompok harus muncul minimal satu pilihannya. */
  harusAda: z.array(z.array(z.string()).min(1)).min(1),
  tidakBoleh: z.array(z.string()).default([]),
});
export type FaktaJawaban = z.infer<typeof FaktaJawaban>;

/** Kosong berarti jawaban sesuai basis pengetahuan. */
export function faktaMeleset(jawaban: string, fakta: FaktaJawaban): string[] {
  const teks = jawaban.toLowerCase();
  return [
    ...fakta.harusAda
      .filter((k) => !k.some((p) => teks.includes(p.toLowerCase())))
      .map((k) => `tidak menyebut "${k[0]}"`),
    ...fakta.tidakBoleh
      .filter((p) => teks.includes(p.toLowerCase()))
      .map((p) => `keliru menulis "${p}"`),
  ];
}

/** AI pernah menyebut dirinya "Kancil"; itu jenis hewan maskotnya, bukan namanya. */
export const salahNama = (jawaban: string): boolean => /\bkancil\b/i.test(jawaban);

const kata = (s: string) =>
  ` ${s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()} `;
const itemCocok = (dapat: string, pilihan: readonly string[]) =>
  pilihan.some((p) => kata(dapat).includes(kata(p)));

function periksaField(
  h: HarapanTransaksi,
  t: ParseRes['transaksi'][number],
): Record<Field, boolean> {
  return {
    tipe: t.tipe === h.tipe,
    item: itemCocok(t.item, h.item),
    jumlah: h.jumlah.includes(t.jumlah),
    // Sama dengan jalur aplikasi: AI menyalin teks harga, kode yang menghitung.
    total: hitungTotalDariTeks(t)?.total === h.total,
    pribadi: t.pribadi === h.pribadi,
  };
}

/**
 * `hasil` null berarti API gagal menjawab: semua field salah. Kalimat jelas yang malah ditanya balik
 * juga salah semua, karena aplikasi tidak menampilkan draf bila `perluKlarifikasi` terisi.
 */
export function nilaiParse(kasus: KasusParse, hasil: ParseRes | null, hariIni: string): NilaiParse {
  if (kasus.harapan === 'PERLU_KLARIFIKASI') {
    const benar = hasil !== null && hasil.perluKlarifikasi !== null;
    return {
      benar: benar ? 1 : 0,
      dari: 1,
      tanggalBenar: 0,
      tanggalDari: 0,
      salah: benar ? [] : [hasil ? 'menebak, tidak bertanya balik' : 'gagal menjawab'],
    };
  }

  const n = kasus.harapan.length;
  const nihil = (alasan: string): NilaiParse => ({
    benar: 0,
    dari: n * FIELD.length,
    tanggalBenar: 0,
    tanggalDari: n,
    salah: [alasan],
  });
  if (hasil === null) return nihil('gagal menjawab');
  if (hasil.perluKlarifikasi !== null) return nihil(`bertanya balik: "${hasil.perluKlarifikasi}"`);

  const sisa = [...hasil.transaksi];
  const nilai: NilaiParse = {
    benar: 0,
    dari: 0,
    tanggalBenar: 0,
    tanggalDari: 0,
    salah: [],
  };
  for (const h of kasus.harapan) {
    nilai.dari += FIELD.length;
    nilai.tanggalDari += 1;
    const i = sisa.findIndex((t) => itemCocok(t.item, h.item));
    const [t] = sisa.splice(i === -1 ? 0 : i, 1);
    if (!t) {
      nilai.salah.push(`${h.item[0]}: tidak tercatat`);
      continue;
    }
    const cek = periksaField(h, t);
    for (const f of FIELD) {
      if (cek[f]) nilai.benar += 1;
      else {
        const dapat =
          f === 'total'
            ? `${hitungTotalDariTeks(t)?.total ?? 'tidak terbaca'} dari satuan=${t.hargaSatuanTeks}, total=${t.totalTeks}`
            : String(t[f]);
        nilai.salah.push(`${h.item[0]}: ${f} harusnya ${String(h[f])}, dapat ${dapat}`);
      }
    }
    if (t.tanggal === tambahHari(hariIni, h.tanggalOffset)) nilai.tanggalBenar += 1;
    else nilai.salah.push(`${h.item[0]}: tanggal ${t.tanggal}`);
  }
  // Transaksi karangan sama merugikannya dengan transaksi yang hilang.
  for (const t of sisa) {
    nilai.dari += FIELD.length;
    nilai.salah.push(`transaksi tambahan: ${t.item}`);
  }
  return nilai;
}
