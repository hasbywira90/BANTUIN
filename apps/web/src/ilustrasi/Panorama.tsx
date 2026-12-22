import { useEffect, useRef, useState } from 'react';
import { useGerakDikurangi } from '../hooks/useMediaQuery.js';
import { GelembungUsaha } from './GelembungUsaha.js';
import { JalanCilin, USAHA } from './JalanCilin.js';
import type { ModulId } from './ikon-modul.js';

/**
 * Panorama penutup dengan empat gelembung yang muncul bergantian saat masuk layar (design-brief 4.4).
 * Di ponsel wadah bisa digeser menyamping (min-width 880 px), posisi awal di tengah.
 */
export default function Panorama({ onPilihModul }: { onPilihModul: (m: ModulId) => void }) {
  const kurangiGerak = useGerakDikurangi();
  const wadah = useRef<HTMLDivElement>(null);
  const [tampil, setTampil] = useState(typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const el = wadah.current;
    if (!el) return;
    // Geser ke tengah di ponsel.
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    if (kurangiGerak || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setTampil(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [kurangiGerak]);

  return (
    <div
      className="panorama-gulir"
      ref={wadah}
      data-lenis-prevent-horizontal
      role="group"
      aria-label="Jalan Cilin: empat usaha dan contoh obrolannya"
    >
      <div className="panorama-panggung" data-tampil={tampil || kurangiGerak || undefined}>
        <JalanCilin varian="panorama" />
        {USAHA.map((u, i) => (
          <GelembungUsaha key={u.id} usaha={u} indeks={i} onPilih={onPilihModul} />
        ))}
      </div>
    </div>
  );
}
