/**
 * Utilitas tanggal `YYYY-MM-DD` tanpa zona waktu.
 * Tidak pernah membaca jam sistem: "hari ini" selalu diterima sebagai parameter.
 */

const POLA_TANGGAL = /^(\d{4})-(\d{2})-(\d{2})$/;
const SEHARI_MS = 86_400_000;

/** Mengubah `YYYY-MM-DD` menjadi nomor hari sejak epoch (UTC). Melempar bila tidak valid. */
export function keNomorHari(tanggal: string): number {
  const cocok = POLA_TANGGAL.exec(tanggal);
  if (!cocok) throw new RangeError(`Tanggal tidak valid: ${tanggal}`);
  const [, t, b, h] = cocok.map(Number) as [number, number, number, number];
  const ms = Date.UTC(t, b - 1, h);
  const cek = new Date(ms);
  if (cek.getUTCFullYear() !== t || cek.getUTCMonth() !== b - 1 || cek.getUTCDate() !== h) {
    throw new RangeError(`Tanggal tidak valid: ${tanggal}`);
  }
  return ms / SEHARI_MS;
}

export function dariNomorHari(nomor: number): string {
  return new Date(nomor * SEHARI_MS).toISOString().slice(0, 10);
}

export function tambahHari(tanggal: string, hari: number): string {
  return dariNomorHari(keNomorHari(tanggal) + hari);
}

/** 0 = Senin … 6 = Minggu. */
export function indeksHariSenin(tanggal: string): number {
  const minggu0 = new Date(keNomorHari(tanggal) * SEHARI_MS).getUTCDay(); // 0 = Minggu
  return (minggu0 + 6) % 7;
}

/** Hari terakhir pada bulan tanggal tersebut. */
export function akhirBulan(tanggal: string): string {
  const [t, b] = tanggal.split('-').map(Number) as [number, number];
  return dariNomorHari(Date.UTC(t, b, 0) / SEHARI_MS);
}
