import {
  DEMO_CONTENT,
  DEMO_PARSE,
  formatRupiah,
  hitungTotalDariTeks,
  nilaiCekin,
  susunLaporan,
  type JawabanCekin,
} from '@bantuin/shared';
import { describe, expect, it } from 'vitest';
import { AREA_CONTOH } from '../../components/landing/data.js';
import { PASANGAN_NGOBROL } from '../../components/landing/ngobrol.js';
import { LABEL_AREA, LABEL_STATUS, NADA_STATUS } from '../../lib/label.js';

/** Jawaban percakapan Kedai Kopi Pak Dedi (design-brief 5.5). */
const JAWABAN_DEDI: JawabanCekin = {
  jenisUsaha: 'kuliner',
  kanalJual: ['langsung'],
  rutinPromosi: 2,
  pencatatan: 1,
  tahuUntung: 1,
  nib: 0,
  nyamanPonsel: 0,
};

describe('teks statis landing dicocokkan dengan logika shared', () => {
  it('Kartu Kondisi contoh sama dengan keluaran mesin Cekin', () => {
    const { status } = nilaiCekin(JAWABAN_DEDI);
    const dariMesin = (['pemasaran', 'keuangan', 'legalitas', 'digital'] as const).map((a) => ({
      area: LABEL_AREA[a],
      status: LABEL_STATUS[status[a]],
      nada: NADA_STATUS[status[a]],
    }));
    expect(AREA_CONTOH).toEqual(dariMesin);
  });

  it('Laporan contoh sama dengan susunLaporan atas fixture DEMO_PARSE', () => {
    const transaksi = DEMO_PARSE.respons.transaksi.map((t) => ({
      tanggal: t.tanggal,
      tipe: t.tipe,
      item: t.item,
      total: hitungTotalDariTeks(t)!.total,
      pribadi: t.pribadi,
    }));
    const l = susunLaporan(transaksi, 'harian', DEMO_PARSE.masukan.hariIni);
    const p = PASANGAN_NGOBROL.find((x) => x.kunci === 'laporan')!;
    expect(p.hasil).toEqual([
      ['Masuk', formatRupiah(l.pemasukan)],
      ['Keluar', formatRupiah(l.pengeluaran)],
      ['Sisa uang', formatRupiah(l.selisihKas)],
    ]);
    expect(p.chat[1]![1]).toBe(DEMO_PARSE.masukan.teks);
  });

  it('Caption contoh sama dengan fixture DEMO_CONTENT', () => {
    const p = PASANGAN_NGOBROL.find((x) => x.kunci === 'caption')!;
    expect(p.hasil.map(([, teks]) => teks)).toEqual(
      DEMO_CONTENT.respons.caption!.map((c) => c.teks),
    );
  });
});
