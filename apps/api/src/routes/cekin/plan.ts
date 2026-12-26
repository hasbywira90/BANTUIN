/** POST /api/ai/cekin/plan (API.md 3.6): himpunan id harus sama persis dengan permintaan. */
import { CekinPlanReq, CekinPlanRes } from '@bantuin/shared';
import { demoCekinPlan } from '../../ai/demo/cekin.js';
import { promptCekinPlan } from '../../ai/prompts/cekin/plan.js';
import type { DefinisiRuteAI } from '../rute-ai.js';

export function idBerbeda(res: CekinPlanRes, req: CekinPlanReq): string | null {
  const diminta = req.aksi.map((a) => a.id);
  const dijawab = res.alasan.map((a) => a.id);
  const kurang = diminta.filter((id) => !dijawab.includes(id));
  const lebih = dijawab.filter((id) => !diminta.includes(id));
  const ganda = dijawab.filter((id, i) => dijawab.indexOf(id) !== i);
  if (kurang.length + lebih.length + ganda.length === 0) return null;
  return [
    kurang.length ? `id hilang: ${kurang.join(', ')}` : '',
    lebih.length ? `id tidak dikenal: ${lebih.join(', ')}` : '',
    ganda.length ? `id ganda: ${ganda.join(', ')}` : '',
  ]
    .filter(Boolean)
    .join('; ');
}

export const ruteCekinPlan: DefinisiRuteAI<CekinPlanReq, CekinPlanRes> = {
  jalur: '/cekin/plan',
  batasIsi: '4kb',
  skemaReq: CekinPlanReq,
  skemaRes: CekinPlanRes,
  suhu: 0.4,
  maksToken: 1000,
  prompt: promptCekinPlan,
  demo: demoCekinPlan,
  periksa: (res, req) => {
    const beda = idBerbeda(res, req);
    return beda ? { pesan: `Daftar id aksi tidak boleh diubah (${beda}).` } : null;
  },
  // Urutkan alasan sesuai urutan aksi dari kode.
  rapikan: (res, req) => ({
    ...res,
    alasan: req.aksi.map((a) => res.alasan.find((x) => x.id === a.id)!),
  }),
};
