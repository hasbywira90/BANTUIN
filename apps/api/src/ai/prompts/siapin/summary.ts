/** Prompt siapin/summary: AI merangkai narasi dari angka yang dihitung klien (SDD 10.4). */
import type { SiapinSummaryReq } from '@bantuin/shared';
import { blokData, sistem } from '../../persona.js';
import type { Prompt } from '../jenis.js';

export const VERSI_PROMPT_SIAPIN_SUMMARY = 'siapin-summary-v2';

const TUGAS = `Tugas: tulis narasi Ringkasan Usaha (maks 800 karakter, 2 sampai 4 kalimat, bahasa baku yang ramah) untuk dilampirkan saat mengurus izin atau pembiayaan.
- Pembacanya petugas atau bank: mulai dari usahanya, tanpa salam, tanpa sapaan "Kak", dan tanpa menyebut Cilin.
- Pakai HANYA angka yang ada di <data>. Jangan menghitung atau menambah angka baru.
- Tulis uang dengan format rupiah Indonesia, misalnya Rp3.000.000.
- Jika jumlahBulanTercatat kurang dari 1, sebutkan bahwa data penjualan masih sedikit.
- Jangan menambahkan klaim, izin, atau prestasi yang tidak ada di data.`;

export function promptSiapinSummary(req: SiapinSummaryReq): Prompt {
  return { system: sistem(TUGAS), user: blokData('data', req) };
}
