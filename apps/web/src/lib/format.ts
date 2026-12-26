/** Utilitas pemformatan tampilan (SDD 5.3). Uang selalu bilangan bulat rupiah. */
import { formatRupiah } from '@bantuin/shared';

export const rupiah = formatRupiah;

/**
 * Pemformat dibuat saat pertama dipakai. `Intl` pertama butuh sekitar 100 ms di HP lambat, dan di
 * tingkat modul biaya itu menahan cat pertama halaman yang tidak menampilkan tanggal atau rupiah.
 * `tanggal` berbentuk `YYYY-MM-DD`; dibaca sebagai UTC agar tidak bergeser zona waktu.
 */
function pemformatTanggal(opsi: Intl.DateTimeFormatOptions) {
  let format: Intl.DateTimeFormat | undefined;
  return (tanggal: string) => {
    format ??= new Intl.DateTimeFormat('id-ID', { ...opsi, timeZone: 'UTC' });
    return format.format(new Date(`${tanggal}T00:00:00Z`));
  };
}

export const tanggalPendek = pemformatTanggal({ day: 'numeric', month: 'short' });
export const tanggalPanjang = pemformatTanggal({ weekday: 'long', day: 'numeric', month: 'long' });
export const namaHariPendek = pemformatTanggal({ weekday: 'short' });
export const namaBulan = pemformatTanggal({ month: 'long', year: 'numeric' });

/** Angka biasa (jumlah barang), mis. 1,5. */
export const angka = (n: number) => new Intl.NumberFormat('id-ID').format(n);

export const persen = (rasio: number) =>
  new Intl.NumberFormat('id-ID', { style: 'percent', maximumFractionDigits: 1 }).format(rasio);
