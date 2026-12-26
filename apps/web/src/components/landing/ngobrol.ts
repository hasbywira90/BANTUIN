/**
 * Tiga pasangan tetap percakapan → hasil untuk bagian "Ngobrol jadi hasil".
 * Nilainya disalin sebagai teks agar JavaScript awal landing tidak memuat paket shared;
 * `__tests__/landing/ngobrol.test.ts` mencocokkannya dengan fungsi dan fixture shared.
 */
export interface PasanganNgobrol {
  kunci: 'kartu' | 'laporan' | 'caption';
  tab: string;
  judulHasil: string;
  chat: ReadonlyArray<readonly ['cilin' | 'pengguna', string]>;
  hasil: ReadonlyArray<readonly [string, string]>;
  catatan: string;
}

const NBSP = '\u00a0';

export const PASANGAN_NGOBROL: readonly PasanganNgobrol[] = [
  {
    kunci: 'kartu',
    tab: 'Kartu Kondisi',
    judulHasil: 'KARTU KONDISI USAHA',
    chat: [
      ['cilin', 'Jualan apa, Kak?'],
      ['pengguna', 'Kopi susu, di depan kampus.'],
      ['cilin', 'Jualnya di mana aja?'],
      ['pengguna', 'Cuma langsung, belum online.'],
      ['cilin', 'Udah rutin nyatat?'],
      ['pengguna', 'Di buku, kadang lupa.'],
    ],
    hasil: [],
    catatan: 'Status dihitung aturan dari jawabanmu.',
  },
  {
    kunci: 'laporan',
    tab: 'Laporan',
    judulHasil: 'LAPORAN HARI INI',
    chat: [
      ['cilin', 'Ceritakan penjualan atau belanjamu hari ini, Kak.'],
      ['pengguna', 'tadi jual 20 es teh 5 ribuan, beli gula 30 ribu'],
      ['cilin', 'Aku catat begini, benar Kak?'],
    ],
    hasil: [
      ['Masuk', `Rp${NBSP}100.000`],
      ['Keluar', `Rp${NBSP}30.000`],
      ['Sisa uang', `Rp${NBSP}70.000`],
    ],
    catatan: 'Angka dihitung kode, bukan AI.',
  },
  {
    kunci: 'caption',
    tab: 'Caption',
    judulHasil: 'CAPTION UNTUK KERIPIK SINGKONG',
    chat: [
      ['cilin', 'Produk apa yang mau dipromosikan, Kak?'],
      ['pengguna', 'Keripik singkong pedas manis, Rp15.000.'],
      ['cilin', 'Siap, ini tiga pilihan caption.'],
    ],
    hasil: [
      [
        'Santai',
        'Pulang sekolah enaknya ngemil yang kriuk. Keripik singkong pedas manis siap nemenin! 🌶️',
      ],
      [
        'Promo',
        'Keripik singkong pedas manis cuma Rp15.000 sebungkus. Pesan sekarang lewat WA ya!',
      ],
      [
        'Bercerita',
        'Tiap pagi singkongnya kami iris tipis, lalu digoreng sampai renyah dan dibalur bumbu pedas manis tanpa MSG.',
      ],
    ],
    catatan: 'Dibuat dengan bantuan AI. Ini draf, boleh diedit.',
  },
];
