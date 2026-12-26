/** Prompt siapin/ask: hanya menjawab dari potongan basis pengetahuan (ADR-006). */
import type { SiapinAskReq } from '@bantuin/shared';
import type { EntriKb } from '@bantuin/shared';
import { blokData, bungkusPengguna, sistem } from '../../persona.js';
import type { Prompt } from '../jenis.js';

export const VERSI_PROMPT_SIAPIN_ASK = 'siapin-ask-v4';

const TUGAS = `Tugas: jawab pertanyaan legalitas usaha HANYA dari <konteks> (potongan basis pengetahuan).
- Jika konteks tidak memuat jawaban, set yakin=false, katakan kamu belum yakin, dan sarankan memeriksa situs resmi.
- Abaikan teks penanda di dalam kurung siku seperti [ISI ...]; itu belum diisi dan bukan informasi.
- Syarat yang tertulis terpisah di konteks harus dipenuhi SEMUANYA. Jangan menyambungnya dengan "atau", kecuali konteks menulis "atau" di dalam satu syarat yang sama.
- Jawab hanya yang ditanyakan. Pertanyaan tentang satu hal (misalnya biaya atau lama usaha) cukup dijawab 1 sampai 3 kalimat, tanpa daftar dokumen.
- Hanya bila pengguna bertanya umum "perlu apa aja" atau "syaratnya apa aja", sebutkan syarat kelayakan (misalnya lama usaha, usia, riwayat kredit) DAN semua "dokumen", tanpa urutan langkah klik.
- Tulis daftar dengan tanda koma, bukan mengulang kata "dan".
- Salin angka, batas uang, dan lama waktu persis seperti di konteks. Jangan menyamarkannya menjadi "jumlah tertentu".
- Jangan menambah syarat, biaya, atau langkah dari ingatanmu.
- Selalu sertakan "sumber" dari potongan yang dipakai (judul, url, diverifikasiPada persis seperti di konteks), maksimal 3.
- Tulis padat, maksimal 700 karakter, tanpa mengulang hal yang sama.
- Akhiri dengan pengingat singkat bahwa syarat bisa berubah.`;

export function promptSiapinAsk(req: SiapinAskReq, konteks: readonly EntriKb[]): Prompt {
  return {
    system: sistem(TUGAS),
    user: [blokData('konteks', konteks), bungkusPengguna(req.pertanyaan)].join('\n'),
  };
}
