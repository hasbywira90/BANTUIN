/** Prompt parse-transactions (SDD 9.3). */
import type { ParseReq } from '@bantuin/shared';
import { blokData, bungkusPengguna, sistem } from '../../persona.js';
import type { Prompt } from '../jenis.js';

export const VERSI_PROMPT_PARSE = 'parse-v2';

const TUGAS = `Tugas: ekstrak transaksi usaha dari kalimat pengguna.
- Satu kalimat bisa berisi beberapa transaksi.
- "jual", "laku", "terjual" => tipe "masuk". "beli", "bayar", "belanja" => tipe "keluar".
- Salin harga SEBAGAI TEKS MENTAH ke hargaSatuanTeks atau totalTeks (misal "5 ribuan", "30 ribu"). JANGAN mengubahnya jadi angka.
- jumlah mengikuti satuan harganya, tanpa dikonversi. "4 lusin risoles 30 ribu per lusin" => jumlah 4, hargaSatuanTeks "30 ribu".
- Jika hanya satu nilai uang disebut untuk pembelian (misal "beli gula 30 ribu"), isi totalTeks dan jumlah 1.
- Tanggal: gunakan hariIni, kecuali pengguna menyebut "kemarin" (hariIni dikurangi 1 hari) atau tanggal eksplisit.
- Tandai pribadi=true jika jelas keperluan pribadi (misal "makan siang sendiri", "bayar listrik rumah").
- Jika jumlah atau harga tidak jelas, JANGAN menebak. Isi perluKlarifikasi dengan satu pertanyaan singkat.
- yakin=false untuk transaksi yang kamu ragukan.
- Bila itemDikenal diberikan, pakai nama yang sama untuk barang yang sama.`;

export function promptParse(req: ParseReq): Prompt {
  return {
    system: sistem(TUGAS),
    user: [
      `<hariIni>${req.hariIni}</hariIni>`,
      req.itemDikenal?.length ? blokData('itemDikenal', req.itemDikenal) : '',
      bungkusPengguna(req.teks),
    ]
      .filter(Boolean)
      .join('\n'),
  };
}
