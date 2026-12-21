/** KB Siapin untuk klien (ADR-017): entri yang boleh tampil, dikelompokkan per tujuan. */
import { entriTampil, muatKb, URUTAN_TUJUAN, type EntriKb, type Tujuan } from '@bantuin/shared';

export const LABEL_TUJUAN: Record<Tujuan, string> = {
  nib: 'NIB',
  kur: 'KUR',
  pirt: 'PIRT (pangan)',
  halal: 'Sertifikasi halal',
};

export interface PanduanTujuan {
  tujuan: Tujuan;
  entri: Array<EntriKb & { terverifikasi: boolean }>;
  dokumen: Array<{ id: string; nama: string }>;
  /** Ada entri yang masih contoh (hanya muncul di mode pengembangan). */
  contoh: boolean;
}

/** Tujuan tanpa entri yang boleh tampil tidak dikembalikan (PRD SIA-01). */
export function panduanPerTujuan(
  pengembangan: boolean = import.meta.env.DEV,
  kb: readonly EntriKb[] = muatKb(),
): PanduanTujuan[] {
  const tampil = entriTampil(kb, { pengembangan });
  return URUTAN_TUJUAN.flatMap((tujuan) => {
    const entri = tampil.filter((e) => e.tujuan === tujuan);
    if (entri.length === 0) return [];
    const dokumen = new Map<string, { id: string; nama: string }>();
    for (const e of entri) for (const d of e.dokumen) if (!dokumen.has(d.id)) dokumen.set(d.id, d);
    return [
      {
        tujuan,
        entri,
        dokumen: [...dokumen.values()],
        contoh: entri.some((e) => !e.terverifikasi),
      },
    ];
  });
}

export const idItemChecklist = (tujuan: Tujuan, itemId: string) => `${tujuan}:${itemId}`;
