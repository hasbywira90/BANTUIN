import { describe, expect, it } from 'vitest';
import { entriTampil, entriTerverifikasi, muatKb } from '../../logic/siapin/kb.js';
import { persenKesiapan } from '../../logic/siapin/kesiapan.js';
import { EntriKb } from '../../schemas/siapin/kb.js';

const terverifikasi: EntriKb = {
  id: 'nib-uji',
  tujuan: 'nib',
  judul: 'Mengurus NIB',
  ringkasan: 'Ringkasan dari sumber resmi.',
  langkah: ['Langkah satu.'],
  dokumen: [{ id: 'ktp', nama: 'KTP' }],
  sumber: [{ judul: 'OSS', url: 'https://oss.go.id', diverifikasiPada: '2026-12-20' }],
};

describe('KB Siapin', () => {
  it('semua berkas KB lolos skema', () => {
    expect(muatKb().length).toBeGreaterThan(0);
    for (const e of muatKb()) expect(EntriKb.safeParse(e).error).toBeUndefined();
  });

  it('entri berpenanda [ISI ...] atau tanggal "DD" belum terverifikasi', () => {
    for (const e of muatKb().filter((x) => JSON.stringify(x).includes('[ISI'))) {
      expect(entriTerverifikasi(e)).toBe(false);
    }
    expect(entriTerverifikasi(terverifikasi)).toBe(true);
    expect(
      entriTerverifikasi({
        ...terverifikasi,
        sumber: [{ ...terverifikasi.sumber[0]!, diverifikasiPada: '2026-12-DD' }],
      }),
    ).toBe(false);
    expect(entriTerverifikasi({ ...terverifikasi, dokumen: [] })).toBe(false);
  });

  it('produksi hanya menampilkan entri terverifikasi; pengembangan menampilkan contoh berlabel', () => {
    const kb = [terverifikasi, ...muatKb()];
    expect(entriTampil(kb, { pengembangan: false }).map((e) => e.id)).toEqual(['nib-uji']);
    const dev = entriTampil(kb, { pengembangan: true });
    expect(dev.length).toBe(kb.length);
    expect(dev.filter((e) => !e.terverifikasi).length).toBe(kb.length - 1);
  });

  it('tidak ada entri halal yang tampil di produksi tanpa verifikasi', () => {
    expect(entriTampil(muatKb(), { pengembangan: false }).some((e) => e.tujuan === 'halal')).toBe(
      false,
    );
  });

  it('persentase kesiapan menghitung dokumen berstatus siap', () => {
    expect(persenKesiapan(['a', 'b', 'c'], { a: 'siap', b: 'diurus' })).toBe(33);
    expect(persenKesiapan(['a', 'b'], { a: 'siap', b: 'siap' })).toBe(100);
    expect(persenKesiapan([], {})).toBe(0);
  });
});
