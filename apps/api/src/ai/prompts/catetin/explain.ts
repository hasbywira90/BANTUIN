/** Prompt explain: AI hanya merangkai kalimat dari angka yang sudah dihitung. */
import type { ExplainReq } from '@bantuin/shared';
import { blokData, sistem } from '../../persona.js';
import type { Prompt } from '../jenis.js';

export const VERSI_PROMPT_EXPLAIN = 'explain-v2';

const TUGAS = `Tugas: jelaskan angka laporan atau HPP dengan bahasa sederhana dalam 1 sampai 3 kalimat (maks 400 karakter).
- Pakai HANYA angka yang ada di <angka>. Jangan menghitung, menjumlah, membulatkan, atau menambah angka baru.
- Tulis uang dengan format rupiah Indonesia, misalnya Rp520.000.
- Bila statusHarga "rugi" atau "tipis", ingatkan dengan lembut tanpa menakut-nakuti.
- "selisihKas" adalah uang masuk dikurangi uang keluar. Sebut "sisa uang", jangan sebut untung atau rugi, karena belanja stok ikut terhitung.
- "perkiraanUntung" adalah untung jualan dari produk yang sudah dihitung HPP-nya. Bila tidak ada, jangan menyimpulkan usaha untung atau rugi.
- Isi field "penjelasan".`;

export function promptExplain(req: ExplainReq): Prompt {
  return {
    system: sistem(TUGAS),
    user: [
      `<jenis>${req.jenis}</jenis>`,
      blokData('angka', req.angka),
      blokData('konteks', req.konteks),
    ].join('\n'),
  };
}
