/**
 * POST /api/ai/siapin/ask (API.md 3.7): hanya dari basis pengetahuan.
 * Di bawah ambang skor → `yakin=false` tanpa memanggil AI. `sumber` hanya URL dari KB yang dipakai.
 */
import { SiapinAskReq, SiapinAskRes, Tanggal } from '@bantuin/shared';
import { z } from 'zod';
import { demoSiapinAsk } from '../../ai/demo/siapin.js';
import { promptSiapinAsk } from '../../ai/prompts/siapin/ask.js';
import { cariKb } from '../../kb/cari.js';
import type { EntriKb } from '@bantuin/shared';
import type { DefinisiRuteAI } from '../rute-ai.js';

/** Teks DESIGN 9.2 "Tidak yakin". */
export const JAWABAN_TIDAK_YAKIN =
  'Hmm, aku belum yakin soal itu, Kak. Lebih aman cek di situs resminya ya.';

const SumberValid = z.object({ judul: z.string().min(1), url: z.url(), diverifikasiPada: Tanggal });

export function ruteSiapinAsk(kb: readonly EntriKb[]): DefinisiRuteAI<SiapinAskReq, SiapinAskRes> {
  const konteks = (req: SiapinAskReq) => cariKb(kb, req.pertanyaan, req.tujuan).map((h) => h.entri);

  return {
    jalur: '/siapin/ask',
    batasIsi: '1kb',
    skemaReq: SiapinAskReq,
    skemaRes: SiapinAskRes,
    suhu: 0.1,
    // Jawaban sampai 900 karakter ditambah 3 sumber dengan alamat panjang; 500 token memotong jawaban NIB.
    maksToken: 900,
    prompt: (req) => promptSiapinAsk(req, konteks(req)),
    demo: demoSiapinAsk,
    tanpaAI: (req) =>
      konteks(req).length === 0 ? { jawaban: JAWABAN_TIDAK_YAKIN, yakin: false, sumber: [] } : null,
    rapikan: (res, req) => {
      // Ambil data sumber dari KB (bukan dari AI), hanya URL yang dipakai dan sudah valid.
      const sumberKb = konteks(req).flatMap((e) => e.sumber);
      const sumber = res.sumber
        .map((s) => sumberKb.find((k) => k.url === s.url))
        .filter(
          (s): s is EntriKb['sumber'][number] =>
            s !== undefined && SumberValid.safeParse(s).success,
        )
        .filter((s, i, arr) => arr.findIndex((x) => x.url === s.url) === i)
        .slice(0, 3);
      // Tanpa sumber terverifikasi, jawaban tidak boleh mengaku yakin.
      return { ...res, sumber, yakin: res.yakin && sumber.length > 0 };
    },
  };
}
