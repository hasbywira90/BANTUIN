/** Kontrak API Catetin: parse-transactions (3.2) dan explain (3.3). */
import { z } from 'zod';
import { Tanggal } from '../umum/dasar.js';
import { KategoriTransaksi, Periode, StatusHarga, TipeTransaksi } from './data.js';

export const ParseReq = z.object({
  teks: z.string().min(1).max(600),
  hariIni: Tanggal,
  itemDikenal: z.array(z.string().max(60)).max(20).optional(),
});
export type ParseReq = z.infer<typeof ParseReq>;

export const TransaksiTerurai = z.object({
  tipe: TipeTransaksi,
  item: z.string().min(1).max(80),
  jumlah: z.number().positive().max(1_000_000),
  hargaSatuanTeks: z.string().max(40).nullable(),
  totalTeks: z.string().max(40).nullable(),
  kategori: KategoriTransaksi,
  pribadi: z.boolean(),
  tanggal: Tanggal,
  yakin: z.boolean(),
});
export type TransaksiTerurai = z.infer<typeof TransaksiTerurai>;

export const ParseRes = z
  .object({
    transaksi: z.array(TransaksiTerurai).max(20),
    perluKlarifikasi: z.string().max(200).nullable(),
  })
  .refine((r) => r.transaksi.length > 0 || r.perluKlarifikasi !== null, {
    message: 'Harus ada transaksi atau pertanyaan klarifikasi',
  });
export type ParseRes = z.infer<typeof ParseRes>;

export const ExplainReq = z.object({
  jenis: z.enum(['laporan', 'hpp']),
  angka: z
    .record(z.string().max(40), z.number())
    .refine((o) => Object.keys(o).length <= 20, { message: 'Maksimal 20 angka' }),
  konteks: z.object({
    periode: Periode.optional(),
    namaProduk: z.string().max(80).optional(),
    statusHarga: StatusHarga.optional(),
  }),
});
export type ExplainReq = z.infer<typeof ExplainReq>;

export const ExplainRes = z.object({
  penjelasan: z.string().max(400),
});
export type ExplainRes = z.infer<typeof ExplainRes>;
