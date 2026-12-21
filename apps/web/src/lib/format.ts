/** Utilitas pemformatan tampilan (SDD 5.3). Uang selalu bilangan bulat rupiah. */
import { formatRupiah } from '@bantuin/shared';

export const rupiah = formatRupiah;

const FORMAT_TANGGAL_PENDEK = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});
const FORMAT_TANGGAL_PANJANG = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
});
const FORMAT_HARI = new Intl.DateTimeFormat('id-ID', { weekday: 'short', timeZone: 'UTC' });
const FORMAT_BULAN = new Intl.DateTimeFormat('id-ID', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** `tanggal` berbentuk `YYYY-MM-DD`; dibaca sebagai UTC agar tidak bergeser zona waktu. */
const keDate = (tanggal: string) => new Date(`${tanggal}T00:00:00Z`);

export const tanggalPendek = (tanggal: string) => FORMAT_TANGGAL_PENDEK.format(keDate(tanggal));
export const tanggalPanjang = (tanggal: string) => FORMAT_TANGGAL_PANJANG.format(keDate(tanggal));
export const namaHariPendek = (tanggal: string) => FORMAT_HARI.format(keDate(tanggal));
export const namaBulan = (tanggal: string) => FORMAT_BULAN.format(keDate(tanggal));

/** Angka biasa (jumlah barang), mis. 1,5. */
export const angka = (n: number) => new Intl.NumberFormat('id-ID').format(n);

export const persen = (rasio: number) =>
  new Intl.NumberFormat('id-ID', { style: 'percent', maximumFractionDigits: 1 }).format(rasio);
