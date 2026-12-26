/**
 * Klien API bertipe dari skema shared (API.md). Respons divalidasi zod di sisi klien juga;
 * teks AI hanya dirender sebagai teks.
 */
import type { KodeGalat } from '@bantuin/shared';
import type { z } from 'zod';
import { TEKS } from '../lib/teks.js';
import type { SKEMA } from './skema.js';

export type NamaEndpoint = keyof typeof SKEMA;
export type MasukanAI<E extends NamaEndpoint> = z.input<(typeof SKEMA)[E]['req']>;
export type HasilAI<E extends NamaEndpoint> = z.output<(typeof SKEMA)[E]['res']>;

const JALUR: Record<NamaEndpoint, string> = {
  parse: '/ai/parse-transactions',
  explain: '/ai/explain',
  content: '/ai/content',
  cekinInterpret: '/ai/cekin/interpret',
  cekinPlan: '/ai/cekin/plan',
  siapinAsk: '/ai/siapin/ask',
  siapinSummary: '/ai/siapin/summary',
  chat: '/ai/chat',
};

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
  const f = opsi.fetch ?? fetch;

  let res: Response;
  let skema: typeof import('./skema.js');
  try {
    // Validator diunduh sambil menunggu server, jadi tidak menambah waktu tunggu.
    [res, skema] = await Promise.all([
      f(`${BASIS_API}${JALUR[nama]}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(masukan),
        signal: opsi.signal,
      }),
      import('./skema.js'),
    ]);
  } catch (err) {
    const n = (err as { name?: string } | null)?.name;
    if (n === 'TimeoutError') throw new GalatKlien('waktu_habis');
    if (n === 'AbortError') throw new GalatKlien('batal');
    throw new GalatKlien('jaringan');
  }

  const isi: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const galat = skema.GalatRes.safeParse(isi);
    if (galat.success) {
      const { code, message } = galat.data.error;
      throw new GalatKlien(code, PESAN[code] ?? message);
    }
    throw new GalatKlien(res.status >= 500 ? 'ai_unavailable' : 'internal_error');
  }
  const hasil = skema.SKEMA[nama].res.safeParse(isi);
  if (!hasil.success) throw new GalatKlien('ai_invalid_output');
  return {
    data: hasil.data as HasilAI<E>,
    demo: res.headers.get(HEADER_MODE)?.toLowerCase() === 'demo',
  };
}
