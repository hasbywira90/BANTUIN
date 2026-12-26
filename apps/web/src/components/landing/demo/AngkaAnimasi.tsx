import { useEffect, useRef, useState } from 'react';
import { useGerakDikurangi } from '../../../hooks/useMediaQuery.js';
import { rupiah } from '../../../lib/format.js';

const DURASI = 450;

/** Angka rupiah dengan animasi hitung singkat; langsung ke nilai akhir bila gerak dikurangi. */
export function AngkaAnimasi({ nilai, testId }: { nilai: number; testId?: string }) {
  const kurangiGerak = useGerakDikurangi();
  const [tampil, setTampil] = useState(nilai);
  const dari = useRef(nilai);

  useEffect(() => {
    if (kurangiGerak || typeof requestAnimationFrame !== 'function') {
      dari.current = nilai;
      return;
    }
    const awal = dari.current;
    const mulai = performance.now();
    let id = 0;
    const langkah = () => {
      const k = Math.min(1, Math.max(0, (performance.now() - mulai) / DURASI));
      const nilaiKini = Math.round(awal + (nilai - awal) * (1 - (1 - k) ** 3));
      setTampil(nilaiKini);
      dari.current = nilaiKini;
      if (k < 1) id = requestAnimationFrame(langkah);
    };
    id = requestAnimationFrame(langkah);
    return () => cancelAnimationFrame(id);
  }, [nilai, kurangiGerak]);

  return (
    <span className="uang" data-testid={testId} data-nilai={nilai}>
      {rupiah(kurangiGerak ? nilai : tampil)}
    </span>
  );
}
