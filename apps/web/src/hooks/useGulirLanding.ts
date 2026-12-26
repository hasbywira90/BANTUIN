/** Gulir halus landing (design-brief 9.1, ADR-016): tautan jangkar dan pemindahan fokus. */
import type { LenisRef } from 'lenis/react';
import { createRef, useCallback } from 'react';
import { tataSemua } from './useSetelahMuat.js';

/**
 * Diisi `LandingLayout`. Dibaca saat menggulir, bukan lewat `useLenis()`: hook itu merender ulang
 * seluruh landing dua kali ketika Lenis siap, tepat sebelum cat pertama.
 */
export const lenisLanding = createRef<LenisRef>();

/** Sama dengan `scroll-padding-top` di landing.css, yang sudah dibaca sendiri oleh Lenis dan browser. */
const TINGGI_KEPALA = 72;

/** Menghentikan gulir jangkar yang masih berjalan; hanya boleh ada satu. */
let hentikan: (() => void) | undefined;

/** Menggulir ke `#id`; setelah sampai, fokus pindah ke judul bagian atau tab demo yang terpilih. */
export function useGulirKe() {
  return useCallback((id: string) => {
    const lenis = lenisLanding.current?.lenis;
    const el = document.getElementById(id);
    if (!el) return;
    const fokus = () => {
      const judul = el.querySelector<HTMLElement>('h1, h2, [role=tab][aria-selected=true]');
      (judul ?? el).focus({ preventScroll: true });
    };
    hentikan?.();
    tataSemua();
    if (!lenis) {
      el.scrollIntoView({ behavior: 'auto', block: 'start' });
      fokus();
      return;
    }

    // Bagian lazy di atas tujuan bisa memanjang saat digulir dan menghentikan animasi lebih awal:
    // pantau sampai tujuan tercapai, gulir lagi bila perlu. Gulir pengguna sendiri selalu menang.
    const sampai = () => Math.abs(el.getBoundingClientRect().top - TINGGI_KEPALA) <= 8;
    const pendengar = new AbortController();
    let percobaan = 0;
    const pantau = setInterval(() => {
      percobaan += 1;
      if (!sampai() && percobaan < 12) {
        if (percobaan % 3 === 0) lenis.scrollTo(el);
        return;
      }
      hentikan?.();
      if (!sampai()) lenis.scrollTo(el, { immediate: true });
      fokus();
    }, 350);
    hentikan = () => {
      clearInterval(pantau);
      pendengar.abort();
      hentikan = undefined;
    };
    for (const jenis of ['wheel', 'touchstart']) {
      window.addEventListener(jenis, hentikan, { passive: true, signal: pendengar.signal });
    }
    lenis.scrollTo(el);
  }, []);
}
