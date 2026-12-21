import { describe, expect, it } from 'vitest';
import {
  AKSI_PER_MINGGU,
  cariAksi,
  JUMLAH_AKSI_RENCANA,
  KATALOG_AKSI,
  susunRencana,
} from '../../logic/cekin/aksi.js';
import { URUTAN_AREA, urutanFokus } from '../../logic/cekin/cekin.js';
import { IdAksi, LangkahRencana, type Area, type StatusArea } from '../../schemas/cekin/data.js';

const SEMUA_STATUS: StatusArea[] = ['aman', 'perlu_perhatian', 'prioritas'];

/** Semua 3⁴ = 81 kombinasi status area. */
function semuaKombinasi(): Record<Area, StatusArea>[] {
  const hasil: Record<Area, StatusArea>[] = [];
  for (const pemasaran of SEMUA_STATUS)
    for (const keuangan of SEMUA_STATUS)
      for (const legalitas of SEMUA_STATUS)
        for (const digital of SEMUA_STATUS) hasil.push({ pemasaran, keuangan, legalitas, digital });
  return hasil;
}

const PRASYARAT: Array<[string, string]> = [
  ['CAT-A3', 'CAT-A4'],
  ['RAM-A3', 'RAM-A4'],
  ['CAT-A1', 'CAT-A5'],
];

describe('KATALOG_AKSI', () => {
  it('berisi 15 aksi unik dengan ID valid dan alasan bawaan ≤ 20 kata', () => {
    expect(KATALOG_AKSI).toHaveLength(15);
    expect(new Set(KATALOG_AKSI.map((a) => a.id)).size).toBe(15);
    for (const a of KATALOG_AKSI) {
      expect(IdAksi.safeParse(a.id).success).toBe(true);
      expect(a.alasanBawaan.split(/\s+/).length).toBeLessThanOrEqual(20);
      expect(a.rute.startsWith('/app')).toBe(true);
    }
  });

  it('jumlah per area: Pemasaran 4, Keuangan 5, Legalitas 3, Digital 3', () => {
    const hitung = (area: Area) => KATALOG_AKSI.filter((a) => a.area === area).length;
    expect(URUTAN_AREA.map(hitung)).toEqual([4, 5, 3, 3]);
  });

  it('prasyarat tercatat di katalog', () => {
    for (const [pra, aksi] of PRASYARAT) expect(cariAksi(aksi)?.prasyarat).toBe(pra);
    expect(cariAksi('XXX-A1')).toBeUndefined();
  });
});

describe('susunRencana (CEK-04): semua 81 kombinasi status', () => {
  const kombinasi = semuaKombinasi();

  it('ada 81 kombinasi', () => {
    expect(kombinasi).toHaveLength(81);
  });

  it.each(kombinasi.map((s) => [JSON.stringify(s), s] as const))('%s', (_label, status) => {
    const rencana = susunRencana(status);

    // 12 aksi unik dari katalog, lolos skema
    expect(rencana).toHaveLength(JUMLAH_AKSI_RENCANA);
    expect(new Set(rencana.map((l) => l.aksiId)).size).toBe(JUMLAH_AKSI_RENCANA);
    for (const langkah of rencana) {
      expect(LangkahRencana.safeParse(langkah).success).toBe(true);
      expect(cariAksi(langkah.aksiId)).toBeDefined();
      expect(langkah.selesai).toBe(false);
      expect(langkah.alasan).toBe(cariAksi(langkah.aksiId)?.alasanBawaan);
    }

    // 3 per minggu, minggu tidak pernah mundur
    for (const minggu of [1, 2, 3, 4]) {
      expect(rencana.filter((l) => l.minggu === minggu)).toHaveLength(AKSI_PER_MINGGU);
    }
    const mingguBerurut = rencana.map((l) => l.minggu);
    expect(mingguBerurut).toEqual([...mingguBerurut].sort());

    // Prasyarat tidak terbalik: bila aksi ada, prasyaratnya ada di minggu yang sama atau lebih awal
    const mingguDari = new Map(rencana.map((l) => [l.aksiId, l.minggu]));
    const posisi = new Map(rencana.map((l, i) => [l.aksiId, i]));
    for (const [pra, aksi] of PRASYARAT) {
      if (!mingguDari.has(aksi)) continue;
      expect(mingguDari.has(pra)).toBe(true);
      expect(mingguDari.get(pra)!).toBeLessThanOrEqual(mingguDari.get(aksi)!);
      expect(posisi.get(pra)!).toBeLessThan(posisi.get(aksi)!);
    }

    // Area fokus pertama diambil lengkap dan muncul paling awal
    const fokus = urutanFokus(status);
    const areaPertama = KATALOG_AKSI.filter((a) => a.area === fokus[0]).map((a) => a.id);
    for (const id of areaPertama) expect(mingguDari.has(id)).toBe(true);
    expect(cariAksi(rencana[0]!.aksiId)?.area).toBe(fokus[0]);

    // Minggu 1 berisi aksi pertama dari tiga area teratas
    const minggu1 = rencana.slice(0, 3).map((l) => cariAksi(l.aksiId)?.area);
    expect(minggu1).toEqual(fokus.slice(0, 3));

    // Deterministik
    expect(susunRencana({ ...status })).toEqual(rencana);
  });
});

describe('susunRencana: contoh konkret', () => {
  it('semua aman → paket "pertahankan" dengan urutan pemecah seri', () => {
    const rencana = susunRencana({
      pemasaran: 'aman',
      keuangan: 'aman',
      legalitas: 'aman',
      digital: 'aman',
    });
    expect(rencana.map((l) => `${l.minggu}:${l.aksiId}`)).toEqual([
      '1:RAM-A1',
      '1:CAT-A1',
      '1:SIA-A1',
      '2:RAM-A2',
      '2:CAT-A2',
      '2:SIA-A2',
      '3:RAM-A3',
      '3:CAT-A3',
      '3:SIA-A3',
      '4:RAM-A4',
      '4:CAT-A4',
      '4:CAT-A5',
    ]);
  });

  it('Digital prioritas lebih dulu, area di luar 12 aksi tidak ikut', () => {
    const rencana = susunRencana({
      pemasaran: 'aman',
      keuangan: 'perlu_perhatian',
      legalitas: 'aman',
      digital: 'prioritas',
    });
    const id = rencana.map((l) => l.aksiId);
    // Digital (3) + Keuangan (5) + Pemasaran (4) = 12; Legalitas tidak muat
    expect(id.slice(0, 3)).toEqual(['DIG-A1', 'CAT-A1', 'RAM-A1']);
    expect(id.some((x) => x.startsWith('SIA'))).toBe(false);
  });
});
