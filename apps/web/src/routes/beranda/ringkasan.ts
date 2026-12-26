import { rentangPeriode, susunLaporan } from '@bantuin/shared';
import { db } from '../../db/db.js';
import { tungguSebentar } from '../../lib/tunggu.js';
import { hariIni } from '../../lib/waktu.js';

export const KUNCI_SAPAAN = 'bantuin:sapaanSelesai';

export async function bacaMinggu(hari: string) {
  const { mulai, selesai } = rentangPeriode('mingguan', hari);
  const minggu = await db.transaksi
    .where('tanggal')
    .between(mulai, selesai, true, true)
    .toArray()
    .catch(() => null);
  // liveQuery mengabaikan DatabaseClosedError. Bedakan galat dari data kosong.
  return minggu === null ? null : susunLaporan(minggu, 'mingguan', hari);
}

// Mulai membaca saat UI Beranda diunduh. Jika IndexedDB lambat, tetap tampilkan
// pintasan dan status memuat. Langganan di layar selalu memeriksa ulang data.
async function isiAwal(hari: string) {
  const laporan = await bacaMinggu(hari);
  if (!laporan || laporan.jumlahTransaksi > 0) return { laporan, kosong: false };
  // Minggu kosong masih bisa punya riwayat lama, catatan pribadi, atau rencana.
  // Baca paling banyak satu kunci per tabel sebelum menampilkan saran awal.
  const kosong = await Promise.all([
    db.transaksi.limit(1).primaryKeys(),
    db.cekin.limit(1).primaryKeys(),
  ])
    .then(([transaksi, cekin]) => !transaksi.length && !cekin.length)
    .catch(() => false);
  return { laporan, kosong };
}

export async function muatRingkasan() {
  if (localStorage.getItem(KUNCI_SAPAAN) !== '1') return null;
  const hari = hariIni();
  const awal = await tungguSebentar(isiAwal(hari));
  return { hari, laporan: awal?.laporan, kosong: awal?.kosong };
}
