import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type VarianTombol = 'utama' | 'aksen' | 'garis' | 'bahaya' | 'teks';

export interface PropsTombol extends ButtonHTMLAttributes<HTMLButtonElement> {
  varian?: VarianTombol;
  ukuran?: 'md' | 'sm';
  memuat?: boolean;
  lebarPenuh?: boolean;
  ikon?: ReactNode;
}

/** Tombol pil bertekstur (DESIGN 5, design-brief 3.3). */
export function Tombol({
  varian = 'utama',
  ukuran = 'md',
  memuat = false,
  lebarPenuh = false,
  ikon,
  className,
  children,
  disabled,
  onClick,
  type = 'button',
  ...rest
}: PropsTombol) {
  const kelas = [
    'tombol',
    `tombol-${varian}`,
    ukuran === 'sm' && 'tombol-sm',
    lebarPenuh && 'tombol-penuh',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <button
      type={type}
      className={kelas}
      disabled={disabled}
      aria-busy={memuat || undefined}
      {...rest}
      // Bukan `disabled`: tombol yang sedang memuat harus tetap memegang fokus papan ketik.
      aria-disabled={memuat || undefined}
      onClick={memuat ? (e) => e.preventDefault() : onClick}
    >
      {memuat ? <span className="pemutar" aria-hidden="true" /> : ikon}
      {children}
    </button>
  );
}
