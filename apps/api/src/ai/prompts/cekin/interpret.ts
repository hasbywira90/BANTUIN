/** Prompt cekin/interpret: tafsir kalimat bebas menjadi jawaban Cekin. */
import type { CekinInterpretReq } from '@bantuin/shared';
import { bungkusPengguna, sistem } from '../../persona.js';
import type { Prompt } from '../jenis.js';

export const VERSI_PROMPT_CEKIN_INTERPRET = 'cekin-interpret-v1';

const TUGAS = `Tugas: tafsirkan cerita pengguna tentang usahanya menjadi jawaban kuesioner Cekin.
Isi null untuk hal yang TIDAK disebut. Jangan menebak.
- jenisUsaha: kuliner | fashion | kerajinan | jasa | pertanian | lainnya.
- kanalJual: daftar dari langsung, wa, medsos, marketplace, reseller.
- rutinPromosi: 0 tiap minggu, 1 kadang-kadang, 2 hampir tidak pernah.
- pencatatan: 0 rutin, 1 kadang-kadang, 2 tidak mencatat.
- tahuUntung: 0 sudah hitung HPP, 1 kira-kira, 2 tidak tahu.
- nib: 0 punya, 1 belum tapi tahu caranya, 2 belum tahu.
- nyamanPonsel: 0 nyaman, 1 bisa yang dasar, 2 perlu dibantu.`;

export function promptCekinInterpret(req: CekinInterpretReq): Prompt {
  return { system: sistem(TUGAS), user: bungkusPengguna(req.teks) };
}
