/** Status jaringan perangkat (`online`/`offline`). */
import { useSyncExternalStore } from 'react';

const langgan = (cb: () => void) => {
  window.addEventListener('online', cb);
  window.addEventListener('offline', cb);
  return () => {
    window.removeEventListener('online', cb);
    window.removeEventListener('offline', cb);
  };
};

export const useDaring = () =>
  useSyncExternalStore(
    langgan,
    () => navigator.onLine,
    () => true,
  );
