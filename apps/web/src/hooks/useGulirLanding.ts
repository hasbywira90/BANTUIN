/** Gulir halus landing (design-brief 9.1, ADR-016): tautan jangkar dan progres gulir per bagian. */
import { useLenis } from 'lenis/react';
import { useCallback, useEffect, type RefObject } from 'react';

export const OFFSET_KEPALA = -72;

/** Menggulir ke `#id`; fokus pindah ke judul bagian tujuan setelah gulir selesai. */
export function useGulirKe() {
  const lenis = useLenis();
  return useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      const fokus = () => {
        const judul = el.querySelector<HTMLElement>('h1, h2');
        (judul ?? el).focus({ preventScroll: true });
      };
      if (lenis) {
        // Bagian lazy di atas tujuan bisa memanjang saat digulir dan menghentikan animasi lebih
        // awal; pantau sampai tujuan tercapai lalu gulir lagi bila perlu.
        const selisih = () => el.getBoundingClientRect().top + OFFSET_KEPALA;
        lenis.scrollTo(el, { offset: OFFSET_KEPALA });
        let percobaan = 0;
        const pantau = setInterval(() => {
          percobaan += 1;
          const sampai = Math.abs(selisih()) <= 8;
          if (!sampai && percobaan < 12) {
            if (percobaan % 3 === 0) lenis.scrollTo(el, { offset: OFFSET_KEPALA });
            return;
          }
          clearInterval(pantau);
          if (!sampai) lenis.scrollTo(el, { offset: OFFSET_KEPALA, immediate: true });
          fokus();
        }, 350);
      } else {
        el.scrollIntoView({ behavior: 'auto', block: 'start' });
        fokus();
      }
    },
    [lenis],
  );
}

const batas = (n: number) => Math.min(1, Math.max(0, n));

/** Progres 0–1 sebuah bagian setinggi lebih dari satu layar (sticky di dalamnya). */
export function hitungProgres(atas: number, tinggi: number, tinggiLayar: number): number {
  const total = tinggi - tinggiLayar;
  if (total <= 0) return 1;
  return batas(-atas / total);
}

/**
 * Menulis `--progres` ke elemen pada setiap peristiwa gulir Lenis (atau gulir bawaan bila Lenis
 * tidak dipasang). Hanya variabel CSS yang berubah; state React diperbarui lewat `onProgres`
 * oleh pemanggil bila perlu. Bila `aktif` salah, progres dikunci ke 1 (keadaan akhir).
 */
export function useProgresGulir(
  ref: RefObject<HTMLElement | null>,
  aktif: boolean,
  onProgres?: (p: number) => void,
) {
  const lenis = useLenis();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!aktif) {
      el.style.setProperty('--progres', '1');
      onProgres?.(1);
      return;
    }
    const hitung = () => {
      const r = el.getBoundingClientRect();
      const p = hitungProgres(r.top, r.height, window.innerHeight);
      el.style.setProperty('--progres', p.toFixed(4));
      onProgres?.(p);
    };
    hitung();
    if (lenis) return lenis.on('scroll', hitung);
    window.addEventListener('scroll', hitung, { passive: true });
    return () => window.removeEventListener('scroll', hitung);
  }, [ref, aktif, lenis, onProgres]);
}
