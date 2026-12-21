import { createApp } from './app.js';
import { PenyediaGemini } from './ai/gemini.js';
import { penyediaNonaktif, type AIProvider } from './ai/provider.js';
import { GalatKonfigurasi, muatKonfigurasi, type Konfigurasi } from './konfigurasi.js';

function buatPenyedia(konfigurasi: Konfigurasi): AIProvider {
  if (!konfigurasi.ai) return penyediaNonaktif;
  switch (konfigurasi.ai.penyedia) {
    case 'gemini':
      return new PenyediaGemini({ kunci: konfigurasi.ai.kunci, model: konfigurasi.ai.model });
  }
}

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
