/** Pilihan saran Cilin (UMU-11) dan pengingat ekspor di Beranda (DESIGN 8.2). Murni agar mudah diuji. */
import {
  cariAksi,
  type Aksi,
  type KodeAksi,
  type LangkahRencana,
  type Minggu,
  type Temuan,
} from '@bantuin/shared';
import { rupiah } from '../../lib/format.js';
import { tautanHpp } from '../catetin/RingkasUang.js';

export const HARI_PENGINGAT_EKSPOR = 7;
const MS_HARI = 86_400_000;

export type Saran =
  | { jenis: 'temuan'; temuan: Temuan }
  | { jenis: 'cekin' }
  | { jenis: 'langkah'; aksi: Aksi }
  | { jenis: 'beres' };

/** Teks pendamping saja. Tujuan langkah selalu mengikuti katalog rencana. */
export function pesanSaran(saran: Saran, adaPenjualan: boolean) {
  if (saran.jenis === 'temuan') return isiTemuan(saran.temuan);
  if (saran.jenis === 'cekin') {
    return {
      teks: 'Yuk, cari tahu bagian usaha yang perlu dibantu dulu.',
      ke: '/app/cekin',
      aksi: 'Cek kondisi usahaku',
    };
  }
  if (saran.jenis === 'beres') {
    return {
      teks: 'Langkahnya sudah beres, Kak! Yuk, lanjut catat jualan.',
      ke: '/app/catetin',
      aksi: 'Catat sekarang',
    };
  }
  const { id, judul, rute } = saran.aksi;
  if (id === 'RAM-A1') {
    return {
      teks: adaPenjualan ? 'Yuk, promosikan jualanmu!' : 'Yuk, kenalkan produk andalan Kakak.',
      ke: rute,
      aksi: 'Buat 3 caption',
    };
  }
  return { teks: judul + '.', ke: rute, aksi: 'Mulai sekarang' };
}

/**
 * Masalah yang terbaca dari catatan didahulukan, lalu langkah rencana yang belum selesai (minggu
 * berjalan dulu). Sebelum Cekin, ajakan hitung HPP menunggu giliran agar Cekin tetap ditawarkan.
 */
export function pilihSaran(
  rencana: readonly LangkahRencana[] | null,
  terdeteksi: ReadonlySet<KodeAksi>,
  minggu: Minggu,
  temuan: readonly Temuan[] = [],
): Saran {
  const utama = temuan.find((t) => rencana !== null || t.jenis !== 'belum_hpp');
  if (utama) return { jenis: 'temuan', temuan: utama };
  if (!rencana) return { jenis: 'cekin' };
  const belum = rencana.filter((l) => !l.selesai && !terdeteksi.has(l.aksiId as KodeAksi));
  const pilihan = belum.find((l) => l.minggu === minggu) ?? belum.find((l) => l.minggu > minggu);
  const aksi = pilihan ? cariAksi(pilihan.aksiId) : undefined;
  return aksi ? { jenis: 'langkah', aksi } : { jenis: 'beres' };
}

const awalKapital = (teks: string) => teks.charAt(0).toUpperCase() + teks.slice(1);

/** Kalimat dan tombol untuk satu temuan. Angkanya dari `cariTemuan`, bukan AI. */
export function isiTemuan(t: Temuan): { teks: string; ke: string; aksi: string } {
  switch (t.jenis) {
    case 'harga_rugi':
      return {
        teks: `${awalKapital(t.item)} dijual ${rupiah(Math.round(t.harga))}, padahal modalnya ${rupiah(Math.round(t.hppPerUnit))}. Tiap laku malah rugi, Kak.`,
        ke: tautanHpp(t.item),
        aksi: 'Cek harga jual',
      };
    case 'harga_tipis':
      return {
        teks: `${awalKapital(t.item)} cuma untung ${rupiah(Math.round(t.harga - t.hppPerUnit))} per produk. Kita cek lagi harganya, yuk.`,
        ke: tautanHpp(t.item),
        aksi: 'Cek harga jual',
      };
    case 'penjualan_turun':
      return {
        teks: `Penjualan 7 hari terakhir turun ${t.persen}% dari 7 hari sebelumnya. Yuk promosikan ${t.andalan}.`,
        ke: `/app/ramein?${new URLSearchParams({ produk: t.andalan })}`,
        aksi: 'Bikin promo',
      };
    case 'belum_hpp':
      return {
        teks: `${awalKapital(t.item)} paling banyak menghasilkan minggu ini, tapi untungnya belum ketahuan. Hitung modalnya dulu, yuk.`,
        ke: tautanHpp(t.item),
        aksi: 'Hitung modal',
      };
  }
}

/**
 * Pengingat ekspor muncul bila ada data, dan cadangan terakhir (atau data pertama, bila belum
 * pernah ekspor) sudah ≥ 7 hari lalu.
 */
export function perluPengingatEkspor(p: {
  dataPertama: string | null;
  eksporTerakhir: string | null;
  sekarang: Date;
}): boolean {
  if (!p.dataPertama) return false;
  const acuan = Date.parse(p.eksporTerakhir ?? p.dataPertama);
  if (Number.isNaN(acuan)) return false;
  return p.sekarang.getTime() - acuan >= HARI_PENGINGAT_EKSPOR * MS_HARI;
}
