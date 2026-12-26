import { useSyncExternalStore } from 'react';

const adaMatchMedia = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function';

export function useMediaQuery(kueri: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      if (!adaMatchMedia()) return () => {};
      const m = window.matchMedia(kueri);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => (adaMatchMedia() ? window.matchMedia(kueri).matches : false),
    () => false,
  );
}

/** `prefers-reduced-motion: reduce` (ADR-016): tanpa Lenis dan tanpa animasi berbasis gulir. */
export const useGerakDikurangi = () => useMediaQuery('(prefers-reduced-motion: reduce)');
