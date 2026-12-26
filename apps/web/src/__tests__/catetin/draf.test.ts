import { DEMO_PARSE, hitungTotalDariTeks } from '@bantuin/shared';
import { describe, expect, it } from 'vitest';
import {
  drafDariTerurai,
  drafValid,
  keTransaksi,
  ringkasDraf,
  totalDraf,
} from '../../components/catetin/draf.js';

const [esTeh, gula] = DEMO_PARSE.respons.transaksi as [
  (typeof DEMO_PARSE.respons.transaksi)[number],
  (typeof DEMO_PARSE.respons.transaksi)[number],
];

describe('draf transaksi', () => {
  it('teks harga AI diubah ke angka oleh fungsi shared', () => {
    const d1 = drafDariTerurai(esTeh);
    const d2 = drafDariTerurai(gula);
    expect(totalDraf(d1)).toBe(hitungTotalDariTeks(esTeh)?.total);
    expect(totalDraf(d1)).toBe(100_000);
    expect(d1.hargaSatuan).toBe(5_000);
    expect(totalDraf(d2)).toBe(30_000);
    expect(d1.ragu || d2.ragu).toBe(false);
  });

  it('harga tidak terbaca → baris ragu dan belum valid', () => {
    const d = drafDariTerurai({ ...esTeh, hargaSatuanTeks: 'seikhlasnya', totalTeks: null });
    expect(d.ragu).toBe(true);
    expect(totalDraf(d)).toBeNull();
    expect(drafValid(d)).toBe(false);
    expect(() => keTransaksi(d, 'chat')).toThrow();
  });

  it('AI ragu → baris ditandai walau harganya terbaca', () => {
    expect(drafDariTerurai({ ...esTeh, yakin: false }).ragu).toBe(true);
  });

  it('ringkasan tidak menghitung uang pribadi', () => {
    const d1 = drafDariTerurai(esTeh);
    const d2 = { ...drafDariTerurai(gula), pribadi: true };
    expect(ringkasDraf([d1, d2])).toEqual({ masuk: 100_000, keluar: 0 });
  });

  it('keTransaksi menghasilkan transaksi bulat rupiah', () => {
    const t = keTransaksi(drafDariTerurai(esTeh), 'chat', 'teks asal');
    expect(t).toMatchObject({
      total: 100_000,
      hargaSatuan: 5_000,
      sumber: 'chat',
      teksAsli: 'teks asal',
    });
  });
});
