// Gagal bila ada entri Siapin yang belum terverifikasi. Butuh `npm run build` lebih dulu.
import { entriTerverifikasi, muatKb } from '../../packages/shared/dist/index.js';

const belum = muatKb().filter((e) => !entriTerverifikasi(e));
if (belum.length > 0) {
  console.error(`Belum diverifikasi: ${belum.map((e) => e.tujuan).join(', ')}.`);
  console.error(
    'Cocokkan dengan sumber resminya, lalu isi diverifikasiPada dengan tanggal lengkap.',
  );
  process.exit(1);
}
console.log('Semua entri Siapin sudah diverifikasi.');
