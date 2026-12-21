import type { ReactNode } from 'react';
import { Cilin } from '../cilin/Cilin.js';

export function KeadaanKosong({ teks, aksi }: { teks: string; aksi?: ReactNode }) {
  return (
    <div className="kosong">
      <Cilin ekspresi="senang" ukuran="kosong" />
      <p>{teks}</p>
      {aksi}
    </div>
  );
}
