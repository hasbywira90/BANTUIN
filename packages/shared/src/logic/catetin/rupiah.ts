/**
 * Pengurai dan pemformat uang rupiah (SDD 7.1, ADR-003).
 * AI hanya menyalin teks harga mentah; fungsi inilah yang mengubahnya jadi angka.
 */

/** Batas atas hasil `parseRupiah` untuk angka (sama dengan skema `Rupiah`). */
export const RUPIAH_MAKS = 10_000_000_000;
/** Batas atas untuk kata bilangan (SDD 7.1 aturan 4). */
export const KATA_BILANGAN_MAKS = 999_999_999;

const PENGALI_SATUAN: Record<string, number> = {
  juta: 1_000_000,
  jt: 1_000_000,
  ribuan: 1_000,
  ribu: 1_000,
  rb: 1_000,
  k: 1_000,
};

const POLA_ANGKA = /^(\d+(?:[.,]\d+)*)\s*(juta|jt|ribuan|ribu|rb|k)?$/;

/** Membulatkan ke bilangan bulat bila selisihnya hanya galat floating point. */
function bulatAman(n: number): number | null {
  const r = Math.round(n);
  return Math.abs(n - r) < 1e-6 ? r : null;
}

/**
 * Mengurai bagian angka (`5.000`, `1,5`, `12.500,00`).
 * - Ada satuan dan pecahan terakhir <= 2 digit: pecahan itu desimal (`1,5 juta`, `1.5 juta`).
 * - Tanpa satuan: tepat 3 digit setelah pemisah berarti ribuan (`5.000`);
 *   koma diikuti 1-2 digit dibaca desimal (`12.500,00`).
 */
function uraiAngka(teks: string, adaSatuan: boolean): number | null {
  if (/^\d+$/.test(teks)) return Number(teks);

  let bagianBulat = teks;
  let pecahan = '';
  const posPemisahAkhir = Math.max(teks.lastIndexOf('.'), teks.lastIndexOf(','));
  const pemisahAkhir = teks[posPemisahAkhir];
  const digitAkhir = teks.slice(posPemisahAkhir + 1);

  if (digitAkhir.length <= 2 && (adaSatuan || pemisahAkhir === ',')) {
    bagianBulat = teks.slice(0, posPemisahAkhir);
    pecahan = digitAkhir;
  }

  const kelompok = bagianBulat.split(/[.,]/);
  if (kelompok.length > 1) {
    const pemisahRibuan = bagianBulat.match(/[.,]/g) ?? [];
    if (new Set(pemisahRibuan).size > 1) return null;
    if (pecahan !== '' && pemisahRibuan[0] === pemisahAkhir) return null;
    const [pertama, ...sisa] = kelompok;
    if (!pertama || pertama.length > 3 || sisa.some((k) => k.length !== 3)) return null;
  }

  const bulat = Number(kelompok.join(''));
  return pecahan === '' ? bulat : bulat + Number(`0.${pecahan}`);
}

const ANGKA_KATA: Record<string, number> = {
  satu: 1,
  dua: 2,
  tiga: 3,
  empat: 4,
  lima: 5,
  enam: 6,
  tujuh: 7,
  delapan: 8,
  sembilan: 9,
};

/** Menafsirkan kata bilangan (`dua puluh lima ribu`) sampai 999.999.999. */
function uraiKataBilangan(teks: string): number | null {
  const token = teks.split(' ');
  let total = 0;
  let kelompok = 0; // nilai di bawah seribu yang sedang dibangun
  let tunda: number | null = null; // angka satuan yang menunggu pengali
  let skalaTerakhir = Infinity; // memastikan juta mendahului ribu

  const tutupKelompok = (skala: number): boolean => {
    const nilai = kelompok + (tunda ?? 0);
    if (nilai === 0 || skala >= skalaTerakhir) return false;
    total += nilai * skala;
    kelompok = 0;
    tunda = null;
    skalaTerakhir = skala;
    return true;
  };

  for (const kata of token) {
    const angka = ANGKA_KATA[kata];
    if (angka !== undefined) {
      if (tunda !== null) return null;
      tunda = angka;
      continue;
    }
    switch (kata) {
      case 'sepuluh':
      case 'sebelas':
      case 'seratus':
        if (tunda !== null) return null;
        kelompok += kata === 'sepuluh' ? 10 : kata === 'sebelas' ? 11 : 100;
        break;
      case 'belas':
      case 'puluh':
      case 'ratus': {
        if (tunda === null) return null;
        const pengali = kata === 'belas' ? 1 : kata === 'puluh' ? 10 : 100;
        kelompok += kata === 'belas' ? 10 + tunda : tunda * pengali;
        tunda = null;
        break;
      }
      case 'seribu':
      case 'seribuan':
        if (tunda !== null || kelompok !== 0) return null;
        tunda = 1;
        if (!tutupKelompok(1_000)) return null;
        break;
      case 'sejuta':
        if (tunda !== null || kelompok !== 0) return null;
        tunda = 1;
        if (!tutupKelompok(1_000_000)) return null;
        break;
      case 'ribu':
      case 'ribuan':
        if (!tutupKelompok(1_000)) return null;
        break;
      case 'juta':
        if (!tutupKelompok(1_000_000)) return null;
        break;
      default:
        return null;
    }
  }

  total += kelompok + (tunda ?? 0);
  return total > 0 && total <= KATA_BILANGAN_MAKS ? total : null;
}

/**
 * Mengubah teks uang bahasa Indonesia menjadi bilangan bulat rupiah.
 * Mengembalikan `null` bila tidak terbaca, negatif, bukan bilangan bulat, atau di luar rentang;
 * klien lalu menandai baris itu untuk diperbaiki pengguna.
 *
 * @example parseRupiah('5 ribuan') // 5000
 * @example parseRupiah('1,5 juta') // 1500000
 * @example parseRupiah('gratis')   // null
 */
export function parseRupiah(teks: string): number | null {
  let s = teks.toLowerCase();
  s = s.replace(/[.,]-/g, ' ');
  s = s.replace(/\b(rp|idr|rupiah)\.?/g, ' ');
  s = s.replace(/\s+/g, ' ').trim();
  // Akhiran lisan: "2500an", "10rb an", "5 ribuan" berarti harga itu sendiri.
  s = s.replace(/^(\d[\d.,]*\s*(?:ribu|rb|juta|jt|k)?)[\s-]*an$/, '$1').trim();
  if (s === '' || s.includes('-')) return null;

  const cocok = POLA_ANGKA.exec(s);
  if (cocok) {
    const [, bagianAngka = '', satuan] = cocok;
    const angka = uraiAngka(bagianAngka, satuan !== undefined);
    if (angka === null) return null;
    const hasil = bulatAman(angka * (satuan ? (PENGALI_SATUAN[satuan] ?? 1) : 1));
    return hasil !== null && hasil >= 0 && hasil <= RUPIAH_MAKS ? hasil : null;
  }

  if (/^[a-z ]+$/.test(s)) return uraiKataBilangan(s);
  return null;
}

// Dibuat saat pertama dipakai: `Intl` pertama menahan cat pertama sekitar 100 ms di HP lambat.
let pemformatRupiah: Intl.NumberFormat | undefined;

/** Format tampilan, mis. `Rp 5.000` (spasi tak putus mengikuti `Intl`). */
export function formatRupiah(n: number): string {
  pemformatRupiah ??= new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  });
  return pemformatRupiah.format(Math.round(n));
}
