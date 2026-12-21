/** Status permintaan AI (SDD 5.2): `AbortController`, batas 20 detik, status → ekspresi Cilin. */
import type { Ekspresi } from '@bantuin/shared';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BATAS_WAKTU_MS,
  GalatKlien,
  panggilAI,
  type HasilAI,
  type MasukanAI,
  type NamaEndpoint,
} from '../api/klien.js';

export type StatusAI = 'diam' | 'memuat' | 'berhasil' | 'galat';

export interface KeadaanAI<T> {
  status: StatusAI;
  data: T | null;
  error: GalatKlien | null;
  demo: boolean;
}

export function ekspresiDariStatus(status: StatusAI): Ekspresi {
  if (status === 'memuat') return 'berpikir';
  if (status === 'galat') return 'ragu';
  return 'senang';
}

export function useAI<E extends NamaEndpoint>(nama: E) {
  const [keadaan, setKeadaan] = useState<KeadaanAI<HasilAI<E>>>({
    status: 'diam',
    data: null,
    error: null,
    demo: false,
  });
  const pengendali = useRef<AbortController | null>(null);

  const batal = useCallback(() => {
    pengendali.current?.abort();
    pengendali.current = null;
  }, []);

  useEffect(() => batal, [batal]);

  const jalankan = useCallback(
    async (masukan: MasukanAI<E>): Promise<HasilAI<E> | null> => {
      batal();
      const c = new AbortController();
      pengendali.current = c;
      setKeadaan((k) => ({ ...k, status: 'memuat', error: null }));
      try {
        const { data, demo } = await panggilAI(nama, masukan, {
          signal: AbortSignal.any([c.signal, AbortSignal.timeout(BATAS_WAKTU_MS)]),
        });
        if (c.signal.aborted) return null;
        setKeadaan({ status: 'berhasil', data, error: null, demo });
        return data;
      } catch (err) {
        if (c.signal.aborted) {
          setKeadaan((k) => ({ ...k, status: 'diam' }));
          return null;
        }
        const galat = err instanceof GalatKlien ? err : new GalatKlien('internal_error');
        setKeadaan((k) => ({ ...k, status: 'galat', error: galat }));
        return null;
      } finally {
        if (pengendali.current === c) pengendali.current = null;
      }
    },
    [nama, batal],
  );

  const reset = useCallback(() => {
    batal();
    setKeadaan({ status: 'diam', data: null, error: null, demo: false });
  }, [batal]);

  return { ...keadaan, jalankan, batal, reset };
}
