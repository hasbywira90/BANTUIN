import { useSyncExternalStore } from 'react';

export function useMediaQuery(kueri: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(kueri);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => window.matchMedia(kueri).matches,
    () => false,
  );
}
