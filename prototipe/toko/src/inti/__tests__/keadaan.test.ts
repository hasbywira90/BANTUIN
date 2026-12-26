import { rupiah } from '@web/lib/format.js';
import { describe, expect, it } from 'vitest';
import { dataContoh, LANGKAH_CONTOH, type LangkahContoh } from '../contoh.js';
import {
  bandingkan,
  ceritakan,
  kabarBerikut,
  pecahTeks,
  rupiahRingkas,
  susunKeadaan,
  type DataUsaha,
} from '../keadaan.js';

const contoh = (...langkah: LangkahContoh[]) => dataContoh(new Set(langkah));
const kosong: DataUsaha = {
  hariIni: '2026-12-24',
  transaksi: [],
  produk: [],
  konten: [],
  checklist: [],
  ringkasanUsaha: false,
  terdeteksi: new Set(),
};

describe('susunKeadaan', () => {
  it('membiarkan toko kosong bila belum ada data', () => {
    const k = susunKeadaan(kosong);
    expect(k).toMatchObject({
      nama: null,
      cekin: null,
      ramein: { poster: [], draf: 0 },
      siapin: { siap: 0, diurus: 0, ringkasanUsaha: false },
      saran: { ke: '/app/cekin' },
    });
    expect(k.catetin.baris).toEqual([]);
    expect(k.catetin.tanggalTerakhir).toBeNull();
  });

  it('menghitung sisa uang contoh: 20 es teh dikurangi gula', () => {
    expect(susunKeadaan(contoh('jual')).catetin.laporan.selisihKas).toBe(100_000);
    expect(susunKeadaan(contoh('jual', 'beli')).catetin.laporan.selisihKas).toBe(70_000);
  });

  it('tidak memasukkan catatan pribadi atau hari lain ke buku hari ini', () => {
    const [jual] = contoh('jual').transaksi;
    const k = susunKeadaan({
      ...kosong,
      transaksi: [
        { ...jual!, id: 'a', tanggal: '2026-12-24', pribadi: true },
        { ...jual!, id: 'b', tanggal: '2026-12-22' },
      ],
    });
    expect(k.catetin.baris).toEqual([]);
    expect(k.catetin.laporan.selisihKas).toBe(0);
    expect(k.catetin.tanggalTerakhir).toBe('2026-12-22');
  });

  it('memasang satu poster per produk, terbaru dulu, dan melewati produk yang sudah dihapus', () => {
    const k = susunKeadaan({
      ...kosong,
      produk: [
        { id: 'a', nama: 'Keripik', hargaJual: 12_000 },
        { id: 'b', nama: 'Dimsum', hargaJual: null },
      ],
      konten: [
        { produkId: 'a', dibuatPada: '2026-12-20T10:00:00.000+07:00' },
        { produkId: 'hilang', dibuatPada: '2026-12-21T10:00:00.000+07:00' },
        { produkId: 'b', dibuatPada: '2026-12-22T10:00:00.000+07:00' },
        { produkId: 'a', dibuatPada: '2026-12-19T10:00:00.000+07:00' },
      ],
    });
    expect(k.ramein.poster.map((p) => p.nama)).toEqual(['Dimsum', 'Keripik']);
    expect(k.ramein.draf).toBe(4);
  });

  it('menampilkan ketiga status pada contoh Cekin', () => {
    const area = susunKeadaan(contoh('cekin')).cekin!.area;
    expect(new Set(area.map((a) => a.status))).toEqual(
      new Set(['aman', 'perlu_perhatian', 'prioritas']),
    );
  });
});

describe('bandingkan', () => {
  it('memberi satu peristiwa pada objek yang tepat untuk tiap langkah cerita', () => {
    const selesai: LangkahContoh[] = [];
    for (const { id, objek } of LANGKAH_CONTOH) {
      const lama = susunKeadaan(contoh(...selesai));
      selesai.push(id);
      const peristiwa = bandingkan(lama, susunKeadaan(contoh(...selesai)));
      expect(peristiwa.map((p) => p.objek)).toEqual([objek]);
    }
  });

  it('menyebut sisa uang dari laporan', () => {
    const [p] = bandingkan(susunKeadaan(contoh('jual')), susunKeadaan(contoh('jual', 'beli')));
    expect(p!.teks).toBe(`Beres! Sisa uang hari ini ${rupiah(70_000)}, Kak.`);
  });

  it('diam bila tidak ada yang berubah atau data dihapus', () => {
    const penuh = susunKeadaan(contoh('jual', 'beli', 'cekin', 'poster', 'berkas'));
    expect(bandingkan(penuh, penuh)).toEqual([]);
    expect(bandingkan(penuh, susunKeadaan(contoh()))).toEqual([]);
  });
});

describe('kabarBerikut', () => {
  const sebelum = susunKeadaan(contoh('jual'));
  const sesudah = susunKeadaan(contoh('jual', 'cekin'));
  const kabar = kabarBerikut(null, sebelum, sesudah);

  it('bertahan saat data lain berubah, dan hilang saat datanya sendiri dihapus', () => {
    expect(kabar?.objek).toBe('cekin');
    const saranBaru = { ...sesudah, saran: { ...sesudah.saran, teks: 'Yuk!' } };
    expect(kabarBerikut(kabar, sesudah, saranBaru)).toBe(kabar);
    expect(kabarBerikut(kabar, sesudah, sebelum)).toBeNull();
  });

  it('diganti kabar yang lebih baru', () => {
    const lebihBaru = susunKeadaan(contoh('jual', 'beli', 'cekin'));
    expect(kabarBerikut(kabar, sesudah, lebihBaru)?.objek).toBe('catetin');
  });
});

describe('ceritakan', () => {
  it('menyebut keadaan kosong apa adanya', () => {
    const k = susunKeadaan(kosong);
    expect(ceritakan(k, 'catetin')).toBe('Belum ada catatan hari ini, Kak.');
    expect(ceritakan(k, 'cekin')).toMatch(/belum dicek/);
    expect(ceritakan(k, 'ramein')).toMatch(/Belum ada poster/);
    expect(ceritakan(k, 'siapin')).toMatch(/Belum ada berkas/);
  });

  it('tidak menyebut poster terpajang lebih banyak dari yang digambar', () => {
    const banyak = Array.from({ length: 5 }, (_, i) => ({
      id: `${i}`,
      nama: 'Kopi',
      hargaJual: null,
    }));
    const konten = banyak.map((p) => ({ produkId: p.id, dibuatPada: '2026-12-24T10:00:00.000Z' }));
    expect(ceritakan(susunKeadaan({ ...kosong, produk: banyak, konten }), 'ramein')).toBe(
      'Ada 5 poster. Yang dipajang 3 terbaru.',
    );
  });

  it('menyebut area prioritas dan jumlah berkas dari data', () => {
    expect(ceritakan(susunKeadaan(contoh('cekin')), 'cekin')).toBe(
      'Yang perlu didahulukan: Legalitas.',
    );
    const checklist = [{ status: 'siap' }, { status: 'diurus' }, { status: 'belum' }] as const;
    expect(ceritakan(susunKeadaan({ ...kosong, checklist }), 'siapin')).toBe(
      '1 berkas siap di rak, 1 masih diurus, Kak.',
    );
    expect(ceritakan(susunKeadaan({ ...kosong, ringkasanUsaha: true }), 'siapin')).toBe(
      'Ringkasan Usaha sudah ada, Kak.',
    );
  });
});

describe('rupiahRingkas', () => {
  it.each([
    [0, '0'],
    [500, '500'],
    [70_000, '70rb'],
    [-30_500, '-30rb'],
    [1_250_000, '1,2jt'],
    [-123_400_000, '-123jt'],
    [2_390_000_000, '2,3M'],
  ])('%i', (n, hasil) => expect(rupiahRingkas(n)).toBe(hasil));
});

describe('pecahTeks', () => {
  it.each([
    ['Es teh', 12, ['Es teh']],
    ['Warung Bu Rina', 10, ['Warung Bu', 'Rina']],
    ['Kedai Kopi Senja Pinggir Kota Lama', 14, ['Kedai Kopi', 'Senja Pinggir…']],
    ['Supercalifragilistik', 10, ['Supercali…']],
  ])('%s', (teks, perBaris, hasil) => {
    expect(pecahTeks(teks, perBaris)).toEqual(hasil);
  });
});
