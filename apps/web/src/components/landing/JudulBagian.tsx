import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Kata } from './Kata.js';

/**
 * H2 bagian; `tekan` dirender sebagai `<em>` berwarna hijau. `tabIndex=-1` agar fokus bisa dipindah ke sini.
 * Kata-katanya naik bergantian saat judul masuk layar. Pengamatnya milik judul sendiri supaya
 * judul di bagian yang dimuat belakangan (lazy) tetap bergerak.
 */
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
  const ref = useRef<HTMLHeadingElement>(null);
  const [tampil, setTampil] = useState(typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const el = ref.current;
    if (!el || tampil) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setTampil(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [tampil]);

  return (
    <h2
      ref={ref}
      id={id}
      tabIndex={-1}
      className={['judul-bagian', tengah && 'judul-tengah', tampil && 'tampil']
        .filter(Boolean)
        .join(' ')}
    >
      {typeof awal === 'string' ? <Kata teks={awal} /> : awal}{' '}
      <em>{typeof tekan === 'string' ? <Kata teks={tekan} mulai={awal ? 3 : 0} /> : tekan}</em>
    </h2>
  );
}
