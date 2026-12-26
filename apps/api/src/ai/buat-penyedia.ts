/** Memilih penyedia AI dari konfigurasi. Dipakai server dan `eval/run.ts`. */
import type { Konfigurasi } from '../konfigurasi.js';
import { PenyediaGemini } from './gemini.js';
import { penyediaNonaktif, type AIProvider } from './provider.js';

export function buatPenyedia(konfigurasi: Konfigurasi): AIProvider {
  if (!konfigurasi.ai) return penyediaNonaktif;
  switch (konfigurasi.ai.penyedia) {
    case 'gemini':
      return new PenyediaGemini({ kunci: konfigurasi.ai.kunci, model: konfigurasi.ai.model });
  }
}
