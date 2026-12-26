/** Kode tombol "Kelola usaha" untuk landing page UMKM (UMU-12, ADR-024). */
export const TANDA_TAMPIL = '#kelola-usaha';
export const TANDA_SEMBUNYI = '#sembunyikan-usaha';

/** Satu baris yang memuat `public/pasang.js`. Kedua tanda di atas dibaca oleh skrip itu. */
export function kodeTombol(asal: string): string {
  return `<script src="${new URL('/pasang.js', asal).href}" defer></script>`;
}
