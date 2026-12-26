/** Angka keuangan satu periode: selisih kas, rekap penjualan, dan perkiraan untung (SDD 7.2). */
import {
  cariTemuan,
  HARI_BANDING,
  normalisasiItem,
  perkiraanUntung,
  rekapPenjualan,
  rentangPeriode,
  susunLaporan,
  tambahHari,
  type Laporan,
  type PenjualanItem,
  type Periode,
  type PerkiraanUntung,
  type Temuan,
} from '@bantuin/shared';
import { db } from './db.js';
import { hppPerNama, type HppProduk } from './hpp.js';

export interface Keuangan {
  laporan: Laporan;
  rekap: PenjualanItem[];
  untung: PerkiraanUntung;
  hpp: Map<string, HppProduk>;
}

const hppAngka = (hpp: ReadonlyMap<string, HppProduk>) =>
  new Map([...hpp].map(([k, v]) => [k, v.hppPerUnit]));

export async function muatKeuangan(periode: Periode, hariIni: string): Promise<Keuangan> {
  const { mulai, selesai } = rentangPeriode(periode, hariIni);
  const [transaksi, hpp] = await Promise.all([
    db.transaksi.where('tanggal').between(mulai, selesai, true, true).toArray(),
    hppPerNama(),
  ]);
  const laporan = susunLaporan(transaksi, periode, hariIni);
  const rekap = rekapPenjualan(transaksi, laporan, hppAngka(hpp));
  return { laporan, rekap, untung: perkiraanUntung(rekap), hpp };
}

export async function muatTemuan(hariIni: string): Promise<Temuan[]> {
  const [transaksi, hpp, produk] = await Promise.all([
    db.transaksi
      .where('tanggal')
      .aboveOrEqual(tambahHari(hariIni, -2 * HARI_BANDING))
      .toArray(),
    hppPerNama(),
    db.produk.toArray(),
  ]);
  return cariTemuan({
    transaksi,
    hargaJual: new Map(produk.map((p) => [normalisasiItem(p.nama), p.hargaJual])),
    hppPerItem: hppAngka(hpp),
    hariIni,
  });
}
