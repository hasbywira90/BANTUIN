/** Jam perangkat. Satu-satunya tempat klien membaca waktu sekarang, agar mudah diganti saat uji. */

/** `YYYY-MM-DD` menurut zona waktu perangkat (SDD 5.3). */
export function hariIni(sekarang: Date = new Date()): string {
  const t = sekarang.getFullYear();
  const b = String(sekarang.getMonth() + 1).padStart(2, '0');
  const h = String(sekarang.getDate()).padStart(2, '0');
  return `${t}-${b}-${h}`;
}

/** Waktu ISO dengan offset perangkat dan milidetik, mis. `2026-12-21T10:00:00.000+07:00`. */
export function waktuIso(sekarang: Date = new Date()): string {
  const offset = -sekarang.getTimezoneOffset();
  const tanda = offset >= 0 ? '+' : '-';
  const abs = Math.abs(offset);
  const lokal = new Date(sekarang.getTime() + offset * 60_000).toISOString().slice(0, 23);
  return `${lokal}${tanda}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(abs % 60).padStart(2, '0')}`;
}

/**
 * UUID v4. `crypto.randomUUID` hanya ada di HTTPS dan localhost; di http://alamat-wifi dirakit dari
 * `getRandomValues`, supaya menyimpan catatan tetap bisa.
 */
export function buatId(): string {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6]! & 0x0f) | 0x40;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const heks = Array.from(b, (n) => n.toString(16).padStart(2, '0')).join('');
  return heks.replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-');
}
