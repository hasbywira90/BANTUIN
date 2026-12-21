/**
 * Klien API bertipe dari skema shared (API.md). Respons divalidasi zod di sisi klien juga;
 * teks AI hanya dirender sebagai teks.
 */
import {
  CekinInterpretReq,
  CekinInterpretRes,
  CekinPlanReq,
  CekinPlanRes,
  ChatReq,
  ChatRes,
  ContentReq,
  ContentRes,
  ExplainReq,
  ExplainRes,
  GalatRes,
  ParseReq,
  ParseRes,
  SiapinAskReq,
  SiapinAskRes,
  SiapinSummaryReq,
  SiapinSummaryRes,
  type KodeGalat,
} from '@bantuin/shared';
import type { z } from 'zod';
import { TEKS } from '../lib/teks.js';

export const ENDPOINT = {
  parse: { jalur: '/ai/parse-transactions', req: ParseReq, res: ParseRes },
  explain: { jalur: '/ai/explain', req: ExplainReq, res: ExplainRes },
  content: { jalur: '/ai/content', req: ContentReq, res: ContentRes },
  cekinInterpret: { jalur: '/ai/cekin/interpret', req: CekinInterpretReq, res: CekinInterpretRes },
  cekinPlan: { jalur: '/ai/cekin/plan', req: CekinPlanReq, res: CekinPlanRes },
  siapinAsk: { jalur: '/ai/siapin/ask', req: SiapinAskReq, res: SiapinAskRes },
  siapinSummary: { jalur: '/ai/siapin/summary', req: SiapinSummaryReq, res: SiapinSummaryRes },
  chat: { jalur: '/ai/chat', req: ChatReq, res: ChatRes },
} as const;

export type NamaEndpoint = keyof typeof ENDPOINT;
export type MasukanAI<E extends NamaEndpoint> = z.input<(typeof ENDPOINT)[E]['req']>;
export type HasilAI<E extends NamaEndpoint> = z.output<(typeof ENDPOINT)[E]['res']>;

export const BASIS_API: string = import.meta.env.VITE_API_BASE || '/api';
export const BATAS_WAKTU_MS = 20_000;
export const HEADER_MODE = 'X-Bantuin-Mode';

export type KodeGalatKlien = KodeGalat | 'luring' | 'jaringan' | 'waktu_habis' | 'batal';

const PESAN: Partial<Record<KodeGalatKlien, string>> = {
  luring: TEKS.perluInternet,
  jaringan: TEKS.luring,
  waktu_habis: TEKS.galatAI,
  ai_unavailable: TEKS.galatAI,
  ai_invalid_output: TEKS.galatAI,
  quota_exceeded: TEKS.kuotaHabis,
};

export class GalatKlien extends Error {
  override name = 'GalatKlien';
  constructor(
    readonly kode: KodeGalatKlien,
    pesan: string = PESAN[kode] ?? TEKS.galatUmum,
    readonly bisaDiulang = kode !== 'validation_error' && kode !== 'payload_too_large',
  ) {
    super(pesan);
  }
}

export interface Jawaban<T> {
  data: T;
  /** Respons tersimpan mode demo (header `X-Bantuin-Mode: demo`). */
  demo: boolean;
}

export async function panggilAI<E extends NamaEndpoint>(
  nama: E,
  masukan: MasukanAI<E>,
  opsi: { signal?: AbortSignal; fetch?: typeof fetch } = {},
): Promise<Jawaban<HasilAI<E>>> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false)
    throw new GalatKlien('luring');
  const ep = ENDPOINT[nama];
  const f = opsi.fetch ?? fetch;

  let res: Response;
  try {
    res = await f(`${BASIS_API}${ep.jalur}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(masukan),
      signal: opsi.signal,
    });
  } catch (err) {
    const n = (err as { name?: string } | null)?.name;
    if (n === 'TimeoutError') throw new GalatKlien('waktu_habis');
    if (n === 'AbortError') throw new GalatKlien('batal');
    throw new GalatKlien('jaringan');
  }

  const isi: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const galat = GalatRes.safeParse(isi);
    if (galat.success) {
      const { code, message } = galat.data.error;
      throw new GalatKlien(code, PESAN[code] ?? message);
    }
    throw new GalatKlien(res.status >= 500 ? 'ai_unavailable' : 'internal_error');
  }
  const hasil = ep.res.safeParse(isi);
  if (!hasil.success) throw new GalatKlien('ai_invalid_output');
  return {
    data: hasil.data as HasilAI<E>,
    demo: res.headers.get(HEADER_MODE)?.toLowerCase() === 'demo',
  };
}
