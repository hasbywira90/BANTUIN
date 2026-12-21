/** Prompt siapin/ask: hanya menjawab dari potongan basis pengetahuan (ADR-006). */
import type { SiapinAskReq } from '@bantuin/shared';
import type { EntriKb } from '../../../kb/kb.js';
import { blokData, bungkusPengguna, sistem } from '../../persona.js';
import type { Prompt } from '../jenis.js';

export const VERSI_PROMPT_SIAPIN_ASK = 'siapin-ask-v1';

const TUGAS = `Tugas: jawab pertanyaan legalitas usaha HANYA dari <konteks> (potongan basis pengetahuan).
- Jika konteks tidak memuat jawaban, set yakin=false, katakan kamu belum yakin, dan sarankan memeriksa situs resmi.
- Abaikan teks penanda di dalam kurung siku seperti [ISI ...]; itu belum diisi dan bukan informasi.
- Jangan menambah syarat, biaya, atau langkah dari ingatanmu.
- Selalu sertakan "sumber" dari potongan yang dipakai (judul, url, diverifikasiPada persis seperti di konteks), maksimal 3.
- Akhiri dengan pengingat bahwa syarat bisa berubah.`;

export function promptSiapinAsk(req: SiapinAskReq, konteks: readonly EntriKb[]): Prompt {
  return {
    system: sistem(TUGAS),
    user: [blokData('konteks', konteks), bungkusPengguna(req.pertanyaan)].join('\n'),
  };
}
