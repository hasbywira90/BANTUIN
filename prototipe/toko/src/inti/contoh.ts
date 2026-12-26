/**
 * Contoh "Warung Bu Rina" untuk prototype. Masukannya fixture demo milik aplikasi, dan angka,
 * status, serta alasannya dihitung fungsi yang sama. Selalu diberi label contoh di layar.
 */
import {
  aksiTerdeteksi,
  alasanSemuaArea,
  DEMO_CONTENT_TUTUP,
  DEMO_PARSE,
  hitungTotalDariTeks,
  nilaiCekin,
  susunRencana,
  type JawabanCekin,
  type Transaksi,
} from '@bantuin/shared';
import type { DataUsaha, ObjekId } from './keadaan.js';

/** Urutan cerita. `aksi` menjadi label tombol di panel objeknya. */
export const LANGKAH_CONTOH = [
  { id: 'jual', objek: 'catetin', aksi: 'Catat 20 es teh terjual' },
  { id: 'beli', objek: 'catetin', aksi: 'Catat belanja gula' },
  { id: 'cekin', objek: 'cekin', aksi: 'Isi Cekin' },
  { id: 'poster', objek: 'ramein', aksi: 'Pasang poster es teh' },
  { id: 'berkas', objek: 'siapin', aksi: 'Siapkan satu berkas' },
] as const satisfies readonly { id: string; objek: ObjekId; aksi: string }[];

export type LangkahContoh = (typeof LANGKAH_CONTOH)[number]['id'];

const { hariIni } = DEMO_PARSE.masukan;
const jam = (menit: number) => `${hariIni}T10:0${menit}:00.000+07:00`;

const TRANSAKSI: Transaksi[] = DEMO_PARSE.respons.transaksi.map((t, i) => ({
  id: `contoh-${i}`,
  tanggal: hariIni,
  tipe: t.tipe,
  item: t.item,
  jumlah: t.jumlah,
  ...hitungTotalDariTeks(t)!,
  kategori: t.kategori,
  pribadi: t.pribadi,
  sumber: 'chat',
  dibuatPada: jam(i),
}));

const JAWABAN: JawabanCekin = {
  jenisUsaha: 'kuliner',
  kanalJual: ['langsung', 'wa'],
  rutinPromosi: 1,
  pencatatan: 1,
  tahuUntung: 1,
  nib: 2,
  nyamanPonsel: 0,
};
const { status } = nilaiCekin(JAWABAN);

export function dataContoh(langkah: ReadonlySet<LangkahContoh>): DataUsaha {
  const ada = (id: LangkahContoh) => langkah.has(id);
  const transaksi = TRANSAKSI.filter((_, i) => ada(i === 0 ? 'jual' : 'beli'));
  return {
    hariIni,
    namaUsaha: 'Warung Bu Rina',
    transaksi,
    cekin: ada('cekin')
      ? {
          id: 'contoh',
          status,
          alasan: alasanSemuaArea(JAWABAN),
          rencana: susunRencana(status),
          dibuatPada: jam(2),
        }
      : undefined,
    produk: [{ id: 'contoh', ...DEMO_CONTENT_TUTUP.masukan.produk }],
    konten: ada('poster') ? [{ produkId: 'contoh', dibuatPada: jam(3) }] : [],
    checklist: ada('berkas') ? [{ status: 'siap' }] : [],
    ringkasanUsaha: false,
    terdeteksi: aksiTerdeteksi({
      hariPenjualanTercatat: new Set(
        transaksi.filter((t) => t.tipe === 'masuk').map((t) => t.tanggal),
      ).size,
      adaTransaksiChat: transaksi.length > 0,
      adaTransaksiPribadi: false,
      adaHpp: false,
      adaHargaDibandingkan: false,
      laporanMingguanDibuka: false,
      konten: { deskripsi: false, caption: false, wa: ada('poster'), kalender: false },
      checklist: { nib: ada('berkas'), pirtAtauHalal: false },
      ringkasanUsahaDisimpan: false,
      terpasang: false,
      eksporPernah: false,
    }),
  };
}
