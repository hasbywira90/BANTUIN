/**
 * Menjalankan satu permintaan AI dengan validasi dan pemulihan (SDD 9.4, API.md 4):
 * - keluaran tidak valid (skema atau pemeriksaan pasca-proses) → ulang sekali dengan pesan perbaikan,
 *   lalu `ai_invalid_output`;
 * - penyedia 5xx/jaringan → ulang sekali, lalu `ai_unavailable`;
 * - waktu habis 20 detik → `ai_unavailable`.
 */
import { GalatApi } from '../middleware/galat.js';
import {
  GalatKeluaranAI,
  GalatPenyediaAI,
  type AIProvider,
  type OpsiGenerate,
} from './provider.js';

export const BATAS_WAKTU_AI_MS = 20_000;
export const MAKS_PERCOBAAN = 2;

/**
 * Hasil pemeriksaan pasca-proses. `null` = lolos.
 * `pulihkan` (opsional) dipakai bila percobaan terakhir masih gagal, alih-alih galat.
 */
export type HasilPeriksa<T> = null | { pesan: string; pulihkan?: (hasil: T) => T };

export interface OpsiJalankan<T> extends Omit<OpsiGenerate<T>, 'signal'> {
  periksa?: (hasil: T) => HasilPeriksa<T>;
  /** Sinyal batal dari klien (koneksi ditutup). */
  signal?: AbortSignal;
  batasWaktuMs?: number;
}

const blokPerbaikan = (pesan: string) =>
  `\n\n<perbaikan>Keluaranmu sebelumnya tidak sesuai: ${pesan}. Perbaiki dan kirim ulang JSON lengkap sesuai skema.</perbaikan>`;

export async function jalankanAI<T>(penyedia: AIProvider, opsi: OpsiJalankan<T>): Promise<T> {
  const { periksa, signal, batasWaktuMs = BATAS_WAKTU_AI_MS, ...dasar } = opsi;
  let perbaikan: string | null = null;
  let galatTerakhir: 'invalid' | 'unavailable' = 'unavailable';

  for (let percobaan = 1; percobaan <= MAKS_PERCOBAAN; percobaan++) {
    const terakhir = percobaan === MAKS_PERCOBAAN;
    const sinyal = signal
      ? AbortSignal.any([signal, AbortSignal.timeout(batasWaktuMs)])
      : AbortSignal.timeout(batasWaktuMs);

    let hasil: T;
    try {
      hasil = await penyedia.generateJSON({
        ...dasar,
        user: perbaikan ? dasar.user + blokPerbaikan(perbaikan) : dasar.user,
        signal: sinyal,
      });
    } catch (err) {
      if (err instanceof GalatKeluaranAI) {
        perbaikan = err.alasan;
        galatTerakhir = 'invalid';
        continue;
      }
      if (err instanceof GalatPenyediaAI) {
        galatTerakhir = 'unavailable';
        if (err.bisaDiulang && !terakhir) continue;
        break;
      }
      throw err;
    }

    const temuan = periksa?.(hasil) ?? null;
    if (temuan === null) return hasil;
    if (terakhir && temuan.pulihkan) return temuan.pulihkan(hasil);
    perbaikan = temuan.pesan;
    galatTerakhir = 'invalid';
  }

  throw new GalatApi(galatTerakhir === 'invalid' ? 'ai_invalid_output' : 'ai_unavailable');
}
