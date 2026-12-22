import type { ReactNode } from 'react';

/** H2 bagian; `tekan` dirender sebagai `<em>` berwarna hijau. `tabIndex=-1` agar fokus bisa dipindah ke sini. */
export function JudulBagian({
  id,
  awal,
  tekan,
  tengah,
}: {
  id?: string;
  awal?: ReactNode;
  tekan: ReactNode;
  tengah?: boolean;
}) {
  return (
    <h2
      id={id}
      tabIndex={-1}
      className={['judul-bagian', tengah && 'judul-tengah'].filter(Boolean).join(' ')}
    >
      {awal} <em>{tekan}</em>
    </h2>
  );
}
