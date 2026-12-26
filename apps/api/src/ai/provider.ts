/**
 * Antarmuka penyedia AI yang dapat diganti (SDD 9.1, ADR-007).
 */
import type { z } from 'zod';

export interface OpsiGenerate<T> {
  system: string;
  user: string;
  /** Dipakai untuk memvalidasi keluaran. */
  schema: z.ZodType<T>;
  maxTokens: number;
  temperature: number;
  signal?: AbortSignal;
}

export interface AIProvider {
  readonly nama: string;
  /**
   * Mengembalikan keluaran yang sudah lolos `schema`.
   * Melempar `GalatKeluaranAI` bila keluaran tidak valid, atau `GalatPenyediaAI` bila penyedia gagal.
   */
  generateJSON<T>(opsi: OpsiGenerate<T>): Promise<T>;
}

/** Keluaran AI tidak terbaca atau tidak lolos skema. `alasan` aman dikirim balik ke AI sebagai perbaikan. */
export class GalatKeluaranAI extends Error {
  override name = 'GalatKeluaranAI';
  constructor(readonly alasan: string) {
    super(alasan);
  }
}

/** Penyedia gagal (jaringan, 5xx, batas kuota penyedia, waktu habis). Tanpa isi respons penyedia. */
export class GalatPenyediaAI extends Error {
  override name = 'GalatPenyediaAI';
  constructor(
    readonly sebab: 'jaringan' | 'waktu_habis' | 'status',
    readonly bisaDiulang: boolean,
    readonly statusHttp?: number,
  ) {
    super(statusHttp ? `Penyedia AI gagal (HTTP ${statusHttp})` : `Penyedia AI gagal (${sebab})`);
  }
}

/** Dipakai pada mode demo: tidak pernah memanggil layanan luar. */
export const penyediaNonaktif: AIProvider = {
  nama: 'demo',
  generateJSON: () => Promise.reject(new GalatPenyediaAI('status', false)),
};
