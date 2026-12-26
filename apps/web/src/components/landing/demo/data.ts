/**
 * Data dan logika murni demo landing (LAN-06, ADR-015). Tidak ada panggilan jaringan.
 * Hasil urai Catetin berasal dari fixture shared (`DEMO_PARSE`) dan dua contoh tambahan dengan bentuk
 * yang sama; angka selalu lewat `parseRupiah`/`hitungTotalDariTeks` dan `susunLaporan` milik shared.
 */
import {
  DEMO_CONTENT,
  DEMO_PARSE,
  persenKesiapan,
  tambahHari,
  type JawabanCekin,
  type Kanal,
  type ParseRes,
  type Skor,
  type Tujuan,
} from '@bantuin/shared';
import { rupiah } from '../../../lib/format.js';
import { PERTANYAAN } from '../../cekin/pertanyaan.js';

export const HARI_INI = DEMO_PARSE.masukan.hariIni;
export const KEMARIN = tambahHari(HARI_INI, -1);

export interface ContohCatetin {
  teks: string;
  hasil: ParseRes;
}

/** Kecocokan dengan skema `ParseRes` dijaga uji, supaya zod tidak ikut terkirim ke landing. */
export const CONTOH_CATETIN: readonly ContohCatetin[] = [
  { teks: DEMO_PARSE.masukan.teks, hasil: DEMO_PARSE.respons },
  {
    teks: 'beli tepung 50rb',
    hasil: {
      transaksi: [
        {
          tipe: 'keluar',
          item: 'tepung',
          jumlah: 1,
          hargaSatuanTeks: null,
          totalTeks: '50rb',
          kategori: 'bahan',
          pribadi: false,
          tanggal: HARI_INI,
          yakin: true,
        },
      ],
      perluKlarifikasi: null,
    },
  },
  {
    teks: 'kemarin laku 12 brownies @35rb',
    hasil: {
      transaksi: [
        {
          tipe: 'masuk',
          item: 'brownies',
          jumlah: 12,
          hargaSatuanTeks: '35rb',
          totalTeks: null,
          kategori: 'penjualan',
          pribadi: false,
          tanggal: KEMARIN,
          yakin: true,
        },
      ],
      perluKlarifikasi: null,
    },
  },
];

/** Contoh hanya memakai dua tanggal: hari ini dan kemarin. */
export const namaHari = (tanggal: string) => (tanggal === HARI_INI ? 'Hari ini' : 'Kemarin');

/** Kabar sisa uang hari itu dari `susunLaporan`, bukan dari AI. Bukan untung: modalnya tidak diketahui. */
export function kabarSisa(sisa: number, tanggal: string = HARI_INI): string {
  const hari = namaHari(tanggal);
  if (sisa > 0) return `Sisa uang ${hari.toLowerCase()} ${rupiah(sisa)}, Kak.`;
  if (sisa < 0) return `${hari} masih minus ${rupiah(-sisa)}, Kak.`;
  return '';
}

// ---------- Cekin ----------

export interface PilihanDemo<T> {
  label: string;
  nilai: T;
}

export interface PertanyaanDemo {
  kunci: 'kanalJual' | 'pencatatan' | 'nib';
  teks: string;
  pilihan: PilihanDemo<Kanal[] | Skor>[];
}

const dariPertanyaan = (kunci: 'pencatatan' | 'nib'): PertanyaanDemo => {
  const q = PERTANYAAN.find((p) => p.kunci === kunci)!;
  return {
    kunci,
    teks: q.teks,
    pilihan: q.pilihan.map((p) => ({ label: p.label, nilai: p.nilai as Skor })),
  };
};

export const PERTANYAAN_DEMO: readonly PertanyaanDemo[] = [
  {
    kunci: 'kanalJual',
    teks: 'Di mana saja Kakak jualan?',
    pilihan: [
      { label: 'Langsung saja', nilai: ['langsung'] },
      { label: 'Langsung + WhatsApp', nilai: ['langsung', 'wa'] },
      { label: 'WhatsApp + media sosial', nilai: ['wa', 'medsos'] },
    ],
  },
  dariPertanyaan('pencatatan'),
  dariPertanyaan('nib'),
];

/** Jawaban yang tidak ditanyakan di demo diisi tetap supaya mesin Cekin asli bisa dipakai. */
export const JAWABAN_TETAP = {
  jenisUsaha: 'kuliner',
  rutinPromosi: 1,
  tahuUntung: 1,
  nyamanPonsel: 0,
} as const satisfies Partial<JawabanCekin>;

export function susunJawaban(pilihan: readonly number[]): JawabanCekin | null {
  if (pilihan.length < PERTANYAAN_DEMO.length) return null;
  const nilai = PERTANYAAN_DEMO.map((q, i) => q.pilihan[pilihan[i]!]!.nilai);
  return {
    ...JAWABAN_TETAP,
    kanalJual: nilai[0] as Kanal[],
    pencatatan: nilai[1] as Skor,
    nib: nilai[2] as Skor,
  };
}

// ---------- Ramein ----------

export interface ProdukDemo {
  id: string;
  nama: string;
  caption: ReadonlyArray<{ gaya: string; teks: string }>;
}

export const PRODUK_DEMO: readonly ProdukDemo[] = [
  {
    id: 'keripik',
    nama: 'Keripik singkong',
    // Fixture shared yang sama dengan mode demo server.
    caption: (DEMO_CONTENT.respons.caption ?? []).map((c) => ({ gaya: c.gaya, teks: c.teks })),
  },
  {
    id: 'dimsum',
    nama: 'Dimsum',
    caption: [
      {
        gaya: 'santai',
        teks: 'Siang-siang enaknya makan yang hangat. Dimsum siap nemenin kamu! 🥟',
      },
      { gaya: 'promo', teks: 'Dimsum hangat, isinya penuh. Pesan sekarang lewat WA ya!' },
      {
        gaya: 'bercerita',
        teks: 'Tiap pagi kami kukus dimsum dari awal, supaya sampai ke meja kamu masih hangat.',
      },
    ],
  },
  {
    id: 'kaos',
    nama: 'Kaos',
    caption: [
      { gaya: 'santai', teks: 'Kaos adem buat nongkrong akhir pekan. Cek warnanya di foto ya! 👕' },
      { gaya: 'promo', teks: 'Kaos baru sudah ready. Stok terbatas, chat kami buat pilih ukuran.' },
      {
        gaya: 'bercerita',
        teks: 'Dari sketsa sederhana jadi kaos yang nyaman dipakai tiap hari. Ini koleksi terbarunya.',
      },
    ],
  },
];

// ---------- Siapin ----------

export const TUJUAN_DEMO: ReadonlyArray<{
  id: Extract<Tujuan, 'nib' | 'kur' | 'pirt'>;
  nama: string;
}> = [
  { id: 'nib', nama: 'NIB' },
  { id: 'kur', nama: 'KUR' },
  { id: 'pirt', nama: 'PIRT' },
];

/** Nama dokumen sengaja generik: persyaratan asli hanya boleh berasal dari KB terverifikasi (ADR-017). */
export const DOKUMEN_CONTOH = (tujuan: string) =>
  Array.from({ length: 5 }, (_, i) => ({
    id: `${tujuan}-${i + 1}`,
    nama: `Dokumen contoh ${i + 1}`,
  }));

export const hitungKesiapan = (tujuan: string, siap: ReadonlySet<string>) => {
  const dok = DOKUMEN_CONTOH(tujuan);
  const status: Record<string, 'siap' | 'belum'> = {};
  for (const d of dok) status[d.id] = siap.has(d.id) ? 'siap' : 'belum';
  return {
    persen: persenKesiapan(
      dok.map((d) => d.id),
      status,
    ),
    siap: dok.filter((d) => siap.has(d.id)).length,
    total: dok.length,
  };
};
