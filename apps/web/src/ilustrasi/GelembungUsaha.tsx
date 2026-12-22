import type { CSSProperties } from 'react';
import { LEBAR, TINGGI, type UsahaSorot } from './JalanCilin.js';

/**
 * Gelembung chat di atas usaha yang disorot (design-brief 4.4). Tombol HTML berlabel lengkap;
 * posisi diturunkan dari koordinat viewBox panorama. Mengetuknya membuka tab modul di demo.
 */
export function GelembungUsaha({
  usaha,
  indeks,
  onPilih,
}: {
  usaha: UsahaSorot;
  indeks: number;
  onPilih: (modul: UsahaSorot['modul']) => void;
}) {
  const gaya = {
    left: `${(usaha.x / LEBAR) * 100}%`,
    top: `${(usaha.y / TINGGI) * 100}%`,
    '--i': indeks,
  } as CSSProperties;
  return (
    <button
      type="button"
      className="gelembung-usaha"
      style={gaya}
      onClick={() => onPilih(usaha.modul)}
      aria-label={`${usaha.nama}, modul ${usaha.label}: "${usaha.teks}"${usaha.balasan ? ` Cilin: "${usaha.balasan}"` : ''}. Coba di demo.`}
    >
      <span
        className="gelembung-chip"
        style={{ '--warna-modul': `var(--m-${usaha.modul})` } as CSSProperties}
      >
        {usaha.label}
      </span>
      <span className="gelembung-isi">{usaha.teks}</span>
      {usaha.balasan && <span className="gelembung-balasan">Cilin: {usaha.balasan}</span>}
    </button>
  );
}
