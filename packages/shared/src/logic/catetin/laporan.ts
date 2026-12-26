/**
 * Ringkasan uang masuk dan keluar usaha (SDD 7.2, PRD CAT-06 dan CAT-07).
 * Ini arus kas, bukan untung-rugi: belanja stok untuk seminggu ikut terhitung di hari belinya.
 * Untung jualan dihitung terpisah dari HPP di `untung.ts`.
 * Transaksi `pribadi` tidak pernah dihitung.
 */
import type { Periode, Transaksi } from '../../schemas/catetin/data.js';
import { akhirBulan, indeksHariSenin, keNomorHari, tambahHari } from '../umum/tanggal.js';

export type TransaksiLaporan = Pick<Transaksi, 'tanggal' | 'tipe' | 'item' | 'total' | 'pribadi'>;

export interface Rentang {
  /** Tanggal awal, inklusif. */
  mulai: string;
  /** Tanggal akhir, inklusif. */
  selesai: string;
}

export interface PengeluaranItem {
  item: string;
  total: number;
}

export interface HarianLaporan {
  tanggal: string;
  pemasukan: number;
  pengeluaran: number;
}

export interface Laporan extends Rentang {
  periode: Periode;
  pemasukan: number;
  pengeluaran: number;
  /** `pemasukan − pengeluaran`. Bukan laba. */
  selisihKas: number;
  jumlahTransaksi: number;
  /** Maksimal 5, dikelompokkan per item, menurun. */
  pengeluaranTerbesar: PengeluaranItem[];
  /** Satu baris per hari dalam rentang, untuk grafik. */
  perHari: HarianLaporan[];
}

export const JUMLAH_PENGELUARAN_TERBESAR = 5;

/** Rentang periode yang memuat `hariIni`. Mingguan = Senin sampai Minggu. */
export function rentangPeriode(periode: Periode, hariIni: string): Rentang {
  keNomorHari(hariIni); // validasi
  switch (periode) {
    case 'harian':
      return { mulai: hariIni, selesai: hariIni };
    case 'mingguan': {
      const mulai = tambahHari(hariIni, -indeksHariSenin(hariIni));
      return { mulai, selesai: tambahHari(mulai, 6) };
    }
    case 'bulanan':
      return { mulai: `${hariIni.slice(0, 7)}-01`, selesai: akhirBulan(hariIni) };
  }
}

/** Huruf kecil dan spasi dirapikan, agar "Gula " dan "gula" satu kelompok. */
export function normalisasiItem(item: string): string {
  return item.toLowerCase().replace(/\s+/g, ' ').trim();
}

/** Menyusun laporan dari transaksi untuk periode yang memuat `hariIni`. */
export function susunLaporan(
  transaksi: readonly TransaksiLaporan[],
  periode: Periode,
  hariIni: string,
): Laporan {
  const rentang = rentangPeriode(periode, hariIni);
  const dipakai = transaksi.filter(
    (t) => !t.pribadi && t.tanggal >= rentang.mulai && t.tanggal <= rentang.selesai,
  );

  let pemasukan = 0;
  let pengeluaran = 0;
  const perItem = new Map<string, number>();
  const perTanggal = new Map<string, HarianLaporan>();

  const awal = keNomorHari(rentang.mulai);
  const akhir = keNomorHari(rentang.selesai);
  for (let n = 0; n <= akhir - awal; n++) {
    const tanggal = tambahHari(rentang.mulai, n);
    perTanggal.set(tanggal, { tanggal, pemasukan: 0, pengeluaran: 0 });
  }

  for (const t of dipakai) {
    const hari = perTanggal.get(t.tanggal);
    if (t.tipe === 'masuk') {
      pemasukan += t.total;
      if (hari) hari.pemasukan += t.total;
    } else {
      pengeluaran += t.total;
      if (hari) hari.pengeluaran += t.total;
      const kunci = normalisasiItem(t.item);
      perItem.set(kunci, (perItem.get(kunci) ?? 0) + t.total);
    }
  }

  const pengeluaranTerbesar = [...perItem]
    .map(([item, total]) => ({ item, total }))
    .sort((a, b) => b.total - a.total || a.item.localeCompare(b.item, 'id'))
    .slice(0, JUMLAH_PENGELUARAN_TERBESAR);

  return {
    periode,
    ...rentang,
    pemasukan,
    pengeluaran,
    selisihKas: pemasukan - pengeluaran,
    jumlahTransaksi: dipakai.length,
    pengeluaranTerbesar,
    perHari: [...perTanggal.values()],
  };
}
