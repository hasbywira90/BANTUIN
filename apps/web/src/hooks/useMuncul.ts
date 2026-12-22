/**
 * Sistem gerak masuk landing: satu IntersectionObserver untuk semua bagian statis.
 * - `[data-muncul-daftar]`: anak langsungnya (kecuali judul, eyebrow, dan paragraf) diberi `data-muncul` dan jeda `--i` berurutan.
 *   Anak yang sendiri berupa `[data-muncul-daftar]` tidak ikut ditandai (mengatur anaknya sendiri).
 * - `[data-muncul]` / `[data-muncul-bagian]`: mendapat kelas `tampil` saat masuk layar (sekali).
 * Gaya sembunyi hanya berlaku bila `.landing[data-gerak]` dipasang, jadi tanpa JS atau dengan gerak
 * dikurangi semua konten langsung terbaca.
 */
import { useEffect, type RefObject } from 'react';

const TEKS_DIAM = /^(H[1-6]|P)$/;

export function useMuncul(akar: RefObject<HTMLElement | null>, aktif: boolean) {
  useEffect(() => {
    const el = akar.current;
    if (!el || !aktif) return;
    el.querySelectorAll<HTMLElement>('[data-muncul-daftar]').forEach((daftar) => {
      Array.from(daftar.children).forEach((anak, i) => {
        if (!(anak instanceof HTMLElement) || anak.hasAttribute('data-muncul-daftar')) return;
        // Judul, eyebrow, dan paragraf tetap diam supaya teks langsung terbaca; hanya isi visual yang naik.
        if (TEKS_DIAM.test(anak.tagName) || anak.classList.contains('eyebrow')) return;
        if (!anak.hasAttribute('data-muncul')) anak.setAttribute('data-muncul', '');
        anak.style.setProperty('--i', String(Math.min(i, 6)));
      });
    });
    const sasaran = el.querySelectorAll('[data-muncul], [data-muncul-bagian]');
    if (typeof IntersectionObserver === 'undefined') {
      sasaran.forEach((n) => n.classList.add('tampil'));
      return;
    }
    const io = new IntersectionObserver(
      (entri) => {
        for (const e of entri) {
          if (!e.isIntersecting) continue;
          e.target.classList.add('tampil');
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.08 },
    );
    sasaran.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [akar, aktif]);
}
