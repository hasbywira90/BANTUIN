import { useEffect, useRef, useState } from 'react';
import { useGerakDikurangi } from '../../hooks/useMediaQuery.js';

const DURASI = 1400;

const format = (n: number, desimal: number) => n.toFixed(desimal).replace('.', ',');

/** Persen yang menghitung naik saat masuk layar; nilai akhir langsung tampil bila gerak dikurangi. */
export function AngkaHitung({
  nilai,
  desimal = 0,
  akhiran = '',
  className,
}: {
  nilai: number;
  desimal?: number;
  akhiran?: string;
  className?: string;
}) {
  const kurangiGerak = useGerakDikurangi();
  const ref = useRef<HTMLParagraphElement>(null);
  const [tampil, setTampil] = useState(nilai);
  const [siap, setSiap] = useState(false);
  const langsung = kurangiGerak || typeof IntersectionObserver === 'undefined';

  useEffect(() => {
    const el = ref.current;
    if (!el || langsung) return;
    setSiap(true);
    setTampil(0);
    let id = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        const mulai = performance.now();
        const langkah = () => {
          const k = Math.min(1, (performance.now() - mulai) / DURASI);
          setTampil(nilai * (1 - (1 - k) ** 4));
          if (k < 1) id = requestAnimationFrame(langkah);
        };
        id = requestAnimationFrame(langkah);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(id);
    };
  }, [langsung, nilai]);

  return (
    <p ref={ref} className={className} data-hitung={siap || undefined}>
      <span className="sr-only">
        {format(nilai, desimal)}
        {akhiran}
      </span>
      <span aria-hidden="true">
        {format(langsung ? nilai : tampil, desimal)}
        {akhiran}
      </span>
    </p>
  );
}
