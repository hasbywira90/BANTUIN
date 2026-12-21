import { describe, expect, it } from 'vitest';
import {
  bacaBerkasImpor,
  buatBerkasEkspor,
  NAMA_APP,
  validasiImpor,
  VERSI_SKEMA_EKSPOR,
  type DataEkspor,
} from '../../logic/umum/ekspor.js';

const DATA: DataEkspor = {
  profil: [
    {
      id: 'utama',
      jenisUsaha: 'kuliner',
      kanalJual: ['wa'],
      dibuatPada: '2026-12-21T10:00:00+07:00',
    },
  ],
  cekin: [],
  transaksi: [
    {
      id: 't1',
      tanggal: '2026-12-21',
      tipe: 'keluar',
      item: 'gula',
      jumlah: 1,
      hargaSatuan: 30_000,
      total: 30_000,
      kategori: 'bahan',
      pribadi: false,
      sumber: 'manual',
      dibuatPada: '2026-12-21T10:00:00+07:00',
    },
  ],
  produk: [{ id: 'p1', nama: 'Es teh', hargaJual: 3_000 }],
  hpp: [],
  konten: [
    {
      id: 'k1',
      produkId: 'p1',
      jenis: 'wa',
      isi: 'Halo Kak',
      dibuatPada: '2026-12-21T10:00:00+07:00',
    },
  ],
  checklist: [
    {
      id: 'nib:ktp',
      tujuan: 'nib',
      itemId: 'ktp',
      status: 'siap',
      diperbaruiPada: '2026-12-21T10:00:00+07:00',
    },
  ],
  chat: [
    {
      id: 'm1',
      modul: 'umum',
      peran: 'pengguna',
      isi: 'Halo',
      dibuatPada: '2026-12-21T10:00:00+07:00',
    },
  ],
};

const EXPORTED_AT = '2026-12-21T10:00:00+07:00';

describe('buatBerkasEkspor (SDD 6.3, UMU-05)', () => {
  it('membuat berkas dengan kepala yang benar', () => {
    const berkas = buatBerkasEkspor(DATA, EXPORTED_AT);
    expect(berkas).toEqual({
      app: 'bantuin',
      schemaVersion: 1,
      exportedAt: EXPORTED_AT,
      data: DATA,
    });
    expect(NAMA_APP).toBe('bantuin');
    expect(VERSI_SKEMA_EKSPOR).toBe(1);
  });

  it('pulang-pergi: hasil ekspor dapat diimpor kembali utuh', () => {
    const teks = JSON.stringify(buatBerkasEkspor(DATA, EXPORTED_AT));
    const hasil = bacaBerkasImpor(teks);
    expect(hasil.ok).toBe(true);
    if (hasil.ok) expect(hasil.berkas.data).toEqual(DATA);
  });

  it('menolak data yang tidak valid saat ekspor', () => {
    expect(() =>
      buatBerkasEkspor({ ...DATA, produk: [{ id: '', nama: '', hargaJual: -1 }] }, EXPORTED_AT),
    ).toThrow();
    expect(() => buatBerkasEkspor(DATA, 'kemarin')).toThrow();
  });
});

describe('validasiImpor (UMU-06)', () => {
  const sah = buatBerkasEkspor(DATA, EXPORTED_AT);

  it('menerima berkas sah', () => {
    expect(validasiImpor(sah)).toEqual({ ok: true, berkas: sah });
  });

  it.each([[{ ...sah, app: 'lokerin' }], [{ ...sah, app: undefined }], [null], [[]], ['bantuin']])(
    'app tidak dikenal ditolak: %j',
    (masukan) => {
      const hasil = validasiImpor(masukan);
      expect(hasil).toMatchObject({ ok: false, alasan: 'app_tidak_dikenal' });
    },
  );

  it.each([
    [{ ...sah, schemaVersion: 2 }],
    [{ ...sah, schemaVersion: '1' }],
    [{ ...sah, schemaVersion: undefined }],
  ])('schemaVersion tidak dikenal ditolak: %j', (masukan) => {
    expect(validasiImpor(masukan)).toMatchObject({ ok: false, alasan: 'versi_tidak_dikenal' });
  });

  it('isi rusak ditolak dengan pesan jelas', () => {
    const rusak = { ...sah, data: { ...sah.data, transaksi: [{ id: 't1', total: 'banyak' }] } };
    const hasil = validasiImpor(rusak);
    expect(hasil).toMatchObject({ ok: false, alasan: 'format_tidak_valid' });
    if (!hasil.ok) expect(hasil.pesan.length).toBeGreaterThan(0);

    const kurangTabel = { ...sah, data: { profil: [] } };
    expect(validasiImpor(kurangTabel)).toMatchObject({ ok: false, alasan: 'format_tidak_valid' });
    expect(validasiImpor({ ...sah, exportedAt: 'tadi' })).toMatchObject({
      ok: false,
      alasan: 'format_tidak_valid',
    });
  });

  it('teks bukan JSON ditolak', () => {
    expect(bacaBerkasImpor('bukan json')).toMatchObject({ ok: false, alasan: 'bukan_json' });
  });
});
