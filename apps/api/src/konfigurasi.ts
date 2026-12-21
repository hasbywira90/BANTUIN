/**
 * Konfigurasi dari variabel lingkungan (SDD 14.2). Nilai rahasia tidak pernah dicetak.
 */
import { z } from 'zod';

const Boolean_ = z
  .enum(['true', 'false', ''])
  .optional()
  .transform((v) => v === 'true');

const SkemaEnv = z.object({
  PORT: z.coerce.number().int().min(1).max(65_535).default(3000),
  ALLOWED_ORIGIN: z.string().optional(),
  AI_PROVIDER: z.string().optional(),
  AI_API_KEY: z.string().optional(),
  AI_MODEL: z.string().optional(),
  DEMO_MODE: Boolean_,
  DAILY_AI_BUDGET: z.coerce.number().int().min(0).default(500),
  NODE_ENV: z.string().optional(),
});

/** Penyedia yang sudah punya implementasi. */
export const PENYEDIA_DIDUKUNG = ['gemini'] as const;
export type NamaPenyedia = (typeof PENYEDIA_DIDUKUNG)[number];

export interface Konfigurasi {
  port: number;
  asalDiizinkan: string[];
  modeDemo: boolean;
  anggaranHarian: number;
  produksi: boolean;
  /** `null` pada mode demo. */
  ai: { penyedia: NamaPenyedia; kunci: string; model: string } | null;
}

/** Galat konfigurasi hanya menyebut nama variabel, tidak pernah nilainya. */
export class GalatKonfigurasi extends Error {
  override name = 'GalatKonfigurasi';
}

const kosongJadiUndefined = (env: NodeJS.ProcessEnv) =>
  Object.fromEntries(Object.entries(env).map(([k, v]) => [k, v === '' ? undefined : v]));

export function muatKonfigurasi(env: NodeJS.ProcessEnv = process.env): Konfigurasi {
  const hasil = SkemaEnv.safeParse(kosongJadiUndefined(env));
  if (!hasil.success) {
    const nama = [...new Set(hasil.error.issues.map((i) => String(i.path[0])))];
    throw new GalatKonfigurasi(`Variabel lingkungan tidak valid: ${nama.join(', ')}`);
  }
  const e = hasil.data;
  const asalDiizinkan = (e.ALLOWED_ORIGIN ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const dasar = {
    port: e.PORT,
    asalDiizinkan,
    modeDemo: e.DEMO_MODE,
    anggaranHarian: e.DAILY_AI_BUDGET,
    produksi: e.NODE_ENV === 'production',
  };
  if (e.DEMO_MODE) return { ...dasar, ai: null };

  const kurang = (['AI_PROVIDER', 'AI_API_KEY', 'AI_MODEL'] as const).filter((k) => !e[k]);
  if (kurang.length > 0) {
    throw new GalatKonfigurasi(
      `Isi ${kurang.join(', ')} di .env, atau set DEMO_MODE=true untuk mode demo.`,
    );
  }
  const penyedia = e.AI_PROVIDER as string;
  if (!(PENYEDIA_DIDUKUNG as readonly string[]).includes(penyedia)) {
    throw new GalatKonfigurasi(
      `AI_PROVIDER "${penyedia}" belum didukung. Pilihan: ${PENYEDIA_DIDUKUNG.join(', ')}.`,
    );
  }
  return {
    ...dasar,
    ai: { penyedia: penyedia as NamaPenyedia, kunci: e.AI_API_KEY!, model: e.AI_MODEL! },
  };
}
