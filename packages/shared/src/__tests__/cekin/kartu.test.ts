import { describe, expect, it } from 'vitest';
import { alasanArea, alasanSemuaArea } from '../../logic/cekin/kartu.js';
import { aksiTerdeteksi, mingguBerjalan, type FaktaKemajuan } from '../../logic/cekin/kemajuan.js';
import type { JawabanCekin } from '../../schemas/cekin/data.js';

const terburuk: JawabanCekin = {
  jenisUsaha: 'kuliner',
  kanalJual: ['langsung'],
  rutinPromosi: 2,
  pencatatan: 2,
  tahuUntung: 2,
  nib: 2,
  nyamanPonsel: 2,
};

describe('alasan Kartu Kondisi', () => {
  it('satu kalimat per area, ≤ 200 karakter, deterministik', () => {
    const a = alasanSemuaArea(terburuk);
    expect(Object.keys(a)).toEqual(['pemasaran', 'keuangan', 'legalitas', 'digital']);
    for (const teks of Object.values(a)) expect(teks.length).toBeLessThanOrEqual(200);
    expect(alasanSemuaArea(terburuk)).toEqual(a);
    expect(a.pemasaran).toBe('Belum ada kanal jualan online, promosi hampir tidak pernah.');
  });

  it('mengikuti skor jawaban', () => {
    expect(
      alasanArea({ ...terburuk, kanalJual: ['wa', 'medsos'], rutinPromosi: 0 }, 'pemasaran'),
    ).toBe('Sudah jualan di beberapa kanal online, promosi rutin tiap minggu.');
    expect(alasanArea({ ...terburuk, nib: 0 }, 'legalitas')).toBe('Sudah punya NIB.');
  });
});

const faktaKosong: FaktaKemajuan = {
  hariPenjualanTercatat: 0,
  adaTransaksiChat: false,
  adaTransaksiPribadi: false,
  adaHpp: false,
  adaHargaDibandingkan: false,
  laporanMingguanDibuka: false,
  konten: { deskripsi: false, caption: false, wa: false, kalender: false },
  checklist: { nib: false, pirtAtauHalal: false },
  ringkasanUsahaDisimpan: false,
  terpasang: false,
  eksporPernah: false,
};

describe('kemajuan rencana', () => {
  it('tanpa data tidak ada yang terdeteksi', () => {
    expect(aksiTerdeteksi(faktaKosong).size).toBe(0);
  });

  it('CAT-A1 baru selesai setelah 7 hari penjualan; lewat chat → DIG-A2', () => {
    const pada = (hari: number) =>
      [
        ...aksiTerdeteksi({ ...faktaKosong, hariPenjualanTercatat: hari, adaTransaksiChat: true }),
      ].sort();
    expect(pada(1)).toEqual(['DIG-A2']);
    expect(pada(6)).toEqual(['DIG-A2']);
    expect(pada(7)).toEqual(['CAT-A1', 'DIG-A2']);
  });

  it('RAM-A1 butuh deskripsi dan caption; RAM-A4 tidak pernah otomatis', () => {
    const konten = { deskripsi: true, caption: false, wa: true, kalender: true };
    expect(aksiTerdeteksi({ ...faktaKosong, konten }).has('RAM-A1')).toBe(false);
    const semua = aksiTerdeteksi({ ...faktaKosong, konten: { ...konten, caption: true } });
    expect(semua.has('RAM-A1')).toBe(true);
    expect(semua.has('RAM-A4')).toBe(false);
  });

  it('minggu berjalan 1 sampai 4', () => {
    expect(mingguBerjalan('2026-12-21', '2026-12-21')).toBe(1);
    expect(mingguBerjalan('2026-12-21', '2026-12-27')).toBe(1);
    expect(mingguBerjalan('2026-12-21', '2026-12-28')).toBe(2);
    expect(mingguBerjalan('2026-12-21', '2027-01-11')).toBe(4);
    expect(mingguBerjalan('2026-12-21', '2027-03-01')).toBe(4);
    expect(mingguBerjalan('2026-12-21', '2026-12-01')).toBe(1);
  });
});
