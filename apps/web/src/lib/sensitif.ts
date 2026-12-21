/**
 * Deteksi data sensitif sebelum teks dikirim ke AI (SDD 11): deretan angka panjang
 * seperti nomor rekening, NIK, atau nomor kartu. Hanya peringatan; pengguna yang menghapus.
 */
const POLA_ANGKA_PANJANG = /\d(?:[\s.-]?\d){9,}/;

/** Kata yang menandakan PIN atau kata sandi diikuti angka. */
const POLA_PIN = /\b(pin|sandi|password|otp)\b\D{0,6}\d{4,}/i;

export function adaDataSensitif(teks: string): boolean {
  return POLA_ANGKA_PANJANG.test(teks) || POLA_PIN.test(teks);
}

export const PESAN_SENSITIF =
  'Sebaiknya jangan tulis nomor rekening, PIN, atau KTP di sini, Kak. Hapus dulu ya.';
