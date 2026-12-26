import { createApp } from './app.js';
import { buatPenyedia } from './ai/buat-penyedia.js';
import { GalatKonfigurasi, muatKonfigurasi, type Konfigurasi } from './konfigurasi.js';

let konfigurasi: Konfigurasi;
try {
  konfigurasi = muatKonfigurasi();
} catch (err) {
  if (err instanceof GalatKonfigurasi) {
    console.error(`Konfigurasi tidak valid: ${err.message}`);
    process.exit(1);
  }
  throw err;
}

const penyedia = buatPenyedia(konfigurasi);
createApp({ konfigurasi, penyedia }).listen(konfigurasi.port, () => {
  const mode = konfigurasi.modeDemo ? 'demo' : `live (${penyedia.nama})`;
  console.log(`BANTUIN API berjalan di port ${konfigurasi.port}, mode ${mode}`);
});
