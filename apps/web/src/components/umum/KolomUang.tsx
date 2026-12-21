import { useId, useState, type ChangeEvent } from 'react';

export interface PropsKolomUang {
  label: string;
  nilai: number | null;
  onUbah: (nilai: number | null) => void;
  galat?: string | null;
  keterangan?: string;
  wajib?: boolean;
  id?: string;
}

const pemisah = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });

/** Ubah teks bebas jadi bilangan bulat rupiah: hanya digit yang dipakai. */
export function uraiKolomUang(teks: string): number | null {
  const digit = teks.replace(/\D/g, '');
  if (digit === '') return null;
  const n = Number(digit);
  return Number.isSafeInteger(n) ? n : null;
}

export const tampilKolomUang = (n: number | null) => (n === null ? '' : pemisah.format(n));

/** Kolom uang: awalan Rp tetap, pemisah ribuan otomatis, label di atas, galat di bawah (DESIGN 5). */
export function KolomUang({ label, nilai, onUbah, galat, keterangan, wajib, id }: PropsKolomUang) {
  const idBawaan = useId();
  const idKolom = id ?? idBawaan;
  const idGalat = `${idKolom}-galat`;
  const idKet = `${idKolom}-ket`;
  const [teks, setTeks] = useState(() => tampilKolomUang(nilai));
  const [nilaiTerakhir, setNilaiTerakhir] = useState(nilai);

  // Sinkron bila nilai diubah dari luar (mis. tombol "Pakai harga ini").
  if (nilai !== nilaiTerakhir) {
    setNilaiTerakhir(nilai);
    setTeks(tampilKolomUang(nilai));
  }

  const ubah = (e: ChangeEvent<HTMLInputElement>) => {
    const n = uraiKolomUang(e.target.value);
    setTeks(tampilKolomUang(n));
    setNilaiTerakhir(n);
    onUbah(n);
  };

  const dijelaskan = [keterangan && idKet, galat && idGalat].filter(Boolean).join(' ') || undefined;

  return (
    <div className="kolom">
      <label className="label" htmlFor={idKolom}>
        {label}
        {wajib && <span aria-hidden="true"> *</span>}
      </label>
      <div className="kolom-uang">
        <span className="kolom-uang-awalan" aria-hidden="true">
          Rp
        </span>
        <input
          id={idKolom}
          inputMode="numeric"
          autoComplete="off"
          value={teks}
          onChange={ubah}
          required={wajib}
          aria-invalid={galat ? true : undefined}
          aria-describedby={dijelaskan}
        />
      </div>
      {keterangan && (
        <p id={idKet} className="teks-kecil teks-muted">
          {keterangan}
        </p>
      )}
      {galat && (
        <p id={idGalat} className="galat-kolom" role="alert">
          {galat}
        </p>
      )}
    </div>
  );
}
