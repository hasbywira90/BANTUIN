/**
 * Pembuat rute `/api/ai/*` (lintas modul). Urutan per permintaan:
 * batas isi → validasi zod → jawaban tanpa AI (bila ada) → mode demo → anggaran harian →
 * penyedia AI dengan validasi dan satu ulangan → pasca-proses → validasi akhir.
 * Pada `quota_exceeded`/`ai_unavailable`, masukan yang cocok dengan contoh demo mendapat respons demo.
 */
import express, { Router, type Response } from 'express';
import type { z } from 'zod';
import type { AnggaranHarian } from '../middleware/anggaran.js';
import { GalatApi } from '../middleware/galat.js';
import { jalankanAI, type HasilPeriksa } from '../ai/jalankan.js';
import type { Prompt } from '../ai/prompts/jenis.js';
import type { AIProvider } from '../ai/provider.js';

export const HEADER_MODE = 'X-Bantuin-Mode';

export interface DepsRuteAI {
  penyedia: AIProvider;
  anggaran: AnggaranHarian;
  modeDemo: boolean;
}

export interface DefinisiRuteAI<Req, Res> {
  jalur: string;
  /** Batas isi permintaan (API.md 2), mis. `1kb`. */
  batasIsi: string;
  skemaReq: z.ZodType<Req, unknown>;
  skemaRes: z.ZodType<Res, unknown>;
  /** Skema untuk AI bila lebih ketat daripada kontrak responsnya; bawaannya `skemaRes`. */
  skemaAI?: (req: Req) => z.ZodType<Res, unknown>;
  suhu: number;
  maksToken: number;
  prompt: (req: Req) => Prompt;
  /** Respons tersimpan untuk masukan contoh; `null` bila bukan contoh. */
  demo: (req: Req) => Res | null;
  /** Jawaban yang bisa diberikan tanpa AI (mis. Siapin di luar basis pengetahuan). */
  tanpaAI?: (req: Req) => Res | null;
  /** Pemeriksaan pasca-proses; gagal → ulang sekali dengan pesan perbaikan. */
  periksa?: (res: Res, req: Req) => HasilPeriksa<Res>;
  /** Perapian akhir yang selalu dijalankan (mis. membuang sumber di luar KB). */
  rapikan?: (res: Res, req: Req) => Res;
}

function kirimDemo(res: Response, data: unknown): void {
  res.setHeader(HEADER_MODE, 'demo');
  res.json(data);
}

export function ruteAI<Req, Res>(def: DefinisiRuteAI<Req, Res>, deps: DepsRuteAI): Router {
  const router = Router();

  router.post(def.jalur, express.json({ limit: def.batasIsi }), async (req, res) => {
    const masukan = def.skemaReq.safeParse(req.body);
    if (!masukan.success) throw new GalatApi('validation_error');
    const data = masukan.data;

    const langsung = def.tanpaAI?.(data);
    if (langsung) {
      res.json(def.skemaRes.parse(langsung));
      return;
    }

    const contohDemo = () => {
      const d = def.demo(data);
      return d === null ? null : def.skemaRes.parse(d);
    };

    if (deps.modeDemo) {
      const d = contohDemo();
      if (!d) throw new GalatApi('ai_unavailable', 'Mode demo hanya menjawab contoh demo, Kak.');
      kirimDemo(res, d);
      return;
    }

    if (!deps.anggaran.pakai()) {
      const d = contohDemo();
      if (d) return kirimDemo(res, d);
      throw new GalatApi('quota_exceeded');
    }

    const batal = new AbortController();
    res.on('close', () => {
      if (!res.writableFinished) batal.abort();
    });

    let hasil: Res;
    try {
      hasil = await jalankanAI(deps.penyedia, {
        ...def.prompt(data),
        schema: def.skemaAI?.(data) ?? def.skemaRes,
        maxTokens: def.maksToken,
        temperature: def.suhu,
        periksa: def.periksa ? (h) => def.periksa!(h, data) : undefined,
        signal: batal.signal,
      });
    } catch (err) {
      if (err instanceof GalatApi && err.kode === 'ai_unavailable') {
        const d = contohDemo();
        if (d) return kirimDemo(res, d);
      }
      throw err;
    }

    const akhir = def.skemaRes.safeParse(def.rapikan ? def.rapikan(hasil, data) : hasil);
    if (!akhir.success) throw new GalatApi('ai_invalid_output');
    res.json(akhir.data);
  });

  return router;
}
