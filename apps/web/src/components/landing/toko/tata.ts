/**
 * Letak, warna, dan tulisan toko di hero, dipakai gambar 2.5D dan adegan 3D supaya keduanya sama.
 * Satuan kira-kira setengah meter: x ke kanan depan, y ke kiri depan, z ke atas.
 */
export type Titik = readonly [x: number, y: number, z: number];

/** Turunan token BANTUIN (tokens.css), ditulis sebagai angka karena WebGL tidak membaca CSS. */
export const WARNA = {
  tinta: '#222222',
  putih: '#fffdf8',
  dinding: '#fff3de',
  krem: '#fff4e0',
  kremTua: '#f1e2c8',
  pasir: '#f3e7d1',
  batu: '#dccbad',
  hijau: '#1f5c4a',
  hijauAtap: '#3a8069',
  hijauDaun: '#5b9c7f',
  hijauMuda: '#dcebe2',
  oranye: '#f28c28',
  oranyeTua: '#c9661a',
  kayu: '#eebf83',
  kayuTengah: '#d79f60',
  kayuTua: '#a9713f',
  kaca: '#d6e9e2',
  siapin: '#7b5ea7',
  siapinMuda: '#9c84c4',
  aman: '#1f5c4a',
  perhatian: '#f28c28',
} as const;

/** Tulisan di papan. Harganya harus sama dengan contoh pertama di demo (diuji). */
export const TULISAN = {
  toko: 'Warung Bu Rina',
  jalan: 'JL. CILIN',
  dagangan: 'Es teh',
  harga: 'Rp5.000',
  hargaGerobak: '5 RIBU',
  untung: '70.000',
} as const;

export const deret = (n: number) => Array.from({ length: n }, (_, i) => i);
