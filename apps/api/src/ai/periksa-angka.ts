/**
 * Pemeriksaan "tidak ada angka baru" untuk explain dan siapin/summary (API.md 3.3, 3.8):
 * setiap angka di teks AI harus berasal dari masukan.
 */

const POLA_ANGKA = /\d+(?:[.,]\d+)*/g;

/** Mengubah satu token angka Indonesia ("398.000", "1,5", "12.500,00") menjadi number. */
export function nilaiToken(token: string): number {
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(token)) {
    return Number(token.replace(/\./g, '').replace(',', '.'));
  }
  if (/^\d{1,3}(,\d{3})+$/.test(token)) return Number(token.replace(/,/g, ''));
  return Number(token.replace(',', '.'));
}

export function angkaDalamTeks(teks: string): number[] {
  return (teks.match(POLA_ANGKA) ?? []).map(nilaiToken).filter(Number.isFinite);
}

/** Angka di `teks` yang tidak cocok dengan satu pun nilai `diizinkan` (toleransi pembulatan tampilan). */
export function angkaAsing(teks: string, diizinkan: readonly number[]): number[] {
  const boleh = diizinkan.flatMap((v) => [v, Math.abs(v)]);
  const cocok = (n: number) =>
    boleh.some(
      (v) => Math.abs(n - v) < 0.01 || n === Math.round(v) || n === Math.round(v * 10) / 10,
    );
  return angkaDalamTeks(teks).filter((n) => !cocok(n));
}
