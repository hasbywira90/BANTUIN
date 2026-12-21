/** Alat bantu uji lintas modul: penyedia tiruan (tidak pernah memanggil AI sungguhan) dan app uji. */
import { GalatKeluaranAI, type AIProvider, type OpsiGenerate } from '../ai/provider.js';
import { createApp } from '../app.js';
import type { Konfigurasi } from '../konfigurasi.js';
import type { EntriKb } from '@bantuin/shared';
import type { CatatanAkses } from '../middleware/log.js';

export const KUNCI_UJI = 'kunci-rahasia-uji-9f3a7c';

type Jawaban = unknown | Error | ((opsi: OpsiGenerate<unknown>) => unknown);

export class PenyediaTiruan implements AIProvider {
  readonly nama = 'tiruan';
  readonly panggilan: OpsiGenerate<unknown>[] = [];

  constructor(private readonly antrean: Jawaban[] = []) {}

  async generateJSON<T>(opsi: OpsiGenerate<T>): Promise<T> {
    this.panggilan.push(opsi as OpsiGenerate<unknown>);
    if (this.antrean.length === 0) throw new Error('Antrean penyedia tiruan habis');
    const berikut = this.antrean.shift();
    if (berikut instanceof Error) throw berikut;
    const nilai =
      typeof berikut === 'function'
        ? (berikut as (o: OpsiGenerate<unknown>) => unknown)(opsi as OpsiGenerate<unknown>)
        : berikut;
    const hasil = opsi.schema.safeParse(nilai);
    if (!hasil.success) throw new GalatKeluaranAI('Tidak sesuai skema');
    return hasil.data;
  }
}

export function konfigurasiUji(ubah: Partial<Konfigurasi> = {}): Konfigurasi {
  return {
    port: 0,
    asalDiizinkan: [],
    modeDemo: false,
    anggaranHarian: 500,
    produksi: false,
    ai: { penyedia: 'gemini', kunci: KUNCI_UJI, model: 'model-uji' },
    ...ubah,
  };
}

export interface OpsiAppUji {
  penyedia?: AIProvider;
  konfigurasi?: Partial<Konfigurasi>;
  kb?: readonly EntriKb[];
  sekarang?: () => number;
  direktoriWeb?: string;
}

export function appUji(opsi: OpsiAppUji = {}) {
  const log: CatatanAkses[] = [];
  const penyedia = opsi.penyedia ?? new PenyediaTiruan();
  const app = createApp({
    konfigurasi: konfigurasiUji(opsi.konfigurasi),
    penyedia,
    catat: (c) => log.push(c),
    kb: opsi.kb,
    sekarang: opsi.sekarang,
    direktoriWeb: opsi.direktoriWeb,
  });
  return { app, log, penyedia };
}

export const appDemo = () => appUji({ konfigurasi: { modeDemo: true, ai: null } });
