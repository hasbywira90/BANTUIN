import {
  aksiTerdeteksi,
  DEMO_CEKIN_PLAN,
  DEMO_PARSE,
  susunLaporan,
  susunRencana,
} from '@bantuin/shared';
import { pilihSaran } from '../../../apps/web/src/components/beranda/saran.js';
import { drafDariTerurai, totalDraf } from '../../../apps/web/src/components/catetin/draf.js';
import { tanggalPanjang } from '../../../apps/web/src/lib/format.js';

// Satu contoh tetap untuk kedua gambar Beranda. Tidak ditulis ke penyimpanan pengguna.
const hari = DEMO_PARSE.masukan.hariIni;
export const tanggal = tanggalPanjang(hari);
const transaksi = DEMO_PARSE.respons.transaksi.map((t) => {
  const total = totalDraf(drafDariTerurai(t));
  if (total === null) throw new Error('Periksa nilai transaksi contoh.');
  return { ...t, total };
});
export const laporan = susunLaporan(transaksi, 'mingguan', hari);
const terdeteksi = aksiTerdeteksi({
  adaTransaksi: transaksi.length > 0,
  adaTransaksiChat: true,
  adaTransaksiPribadi: false,
  adaHpp: false,
  adaHargaDibandingkan: false,
  laporanMingguanDibuka: false,
  konten: { deskripsi: false, caption: false, wa: false, kalender: false },
  checklist: { nib: false, pirtAtauHalal: false },
  ringkasanUsahaDisimpan: false,
  terpasang: false,
  eksporPernah: false,
});
const rencana = susunRencana(DEMO_CEKIN_PLAN.masukan.status);
export const langkah = rencana
  .filter((l) => l.minggu === 1)
  .map((l) => ({
    ...l,
    tercatat: [...terdeteksi].some((k) => k === l.aksiId),
  }));
export const selesai = langkah.filter((l) => l.tercatat).length;
const saran = pilihSaran(rencana, terdeteksi, 1);
if (saran.jenis !== 'langkah' || saran.aksi.id !== 'RAM-A1') {
  throw new Error('Sesuaikan teks ajakan Cilin dengan rencana demo.');
}
export const aksi = saran.aksi;
