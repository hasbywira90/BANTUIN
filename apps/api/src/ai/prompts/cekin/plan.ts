/** Prompt cekin/plan: AI hanya menulis ringkasan dan alasan; aksi sudah dipilih kode (ADR-005). */
import type { CekinPlanReq } from '@bantuin/shared';
import { blokData, sistem } from '../../persona.js';
import type { Prompt } from '../jenis.js';

export const VERSI_PROMPT_CEKIN_PLAN = 'cekin-plan-v1';

const TUGAS = `Tugas: tulis "ringkasan" (maks 2 kalimat, menyemangati, tanpa janji hasil) dan satu "alasan" (maks 20 kata) untuk SETIAP aksi.
- "alasan" berisi tepat 12 item, satu per id aksi, urutan sama dengan <aksi>.
- Dilarang menambah, menghapus, mengganti, atau mengubah id aksi.
- Sesuaikan alasan dengan jenis usaha dan status area.`;

export function promptCekinPlan(req: CekinPlanReq): Prompt {
  return {
    system: sistem(TUGAS),
    user: [
      blokData('profil', { jenisUsaha: req.jenisUsaha }),
      blokData('status', req.status),
      blokData('aksi', req.aksi),
    ].join('\n'),
  };
}
