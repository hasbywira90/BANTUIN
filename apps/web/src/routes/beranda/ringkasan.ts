import { db } from '../../db/db.js';
import { muatKeuangan } from '../../db/keuangan.js';
import { tungguSebentar } from '../../lib/tunggu.js';
import { hariIni } from '../../lib/waktu.js';

export const KUNCI_SAPAAN = 'bantuin:sapaanSelesai';

// liveQuery mengabaikan DatabaseClosedError. `null` membedakan galat dari data kosong.
export const bacaMinggu = (hari: string) => muatKeuangan('mingguan', hari).catch(() => null);

// Mulai membaca saat UI Beranda diunduh. Jika IndexedDB lambat, tetap tampilkan
// pintasan dan status memuat. Langganan di layar selalu memeriksa ulang data.
async function isiAwal(hari: string) {
  const keuangan = await bacaMinggu(hari);
  if (!keuangan || keuangan.laporan.jumlahTransaksi > 0) return { keuangan, kosong: false };
  // Minggu kosong masih bisa punya riwayat lama, catatan pribadi, atau rencana.
  // Baca paling banyak satu kunci per tabel sebelum menampilkan saran awal.
  const kosong = await Promise.all([
    db.transaksi.limit(1).primaryKeys(),
    db.cekin.limit(1).primaryKeys(),
  ])
    .then(([transaksi, cekin]) => !transaksi.length && !cekin.length)
    .catch(() => false);
  return { keuangan, kosong };
}

export async function muatRingkasan() {
  if (localStorage.getItem(KUNCI_SAPAAN) !== '1') return null;
  const hari = hariIni();
  const awal = await tungguSebentar(isiAwal(hari));
  return { hari, keuangan: awal?.keuangan, kosong: awal?.kosong };
}
