import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Memuat anak (komponen `lazy`) saat wadah mendekati layar (ADR-015). Wadah punya tinggi minimum
 * tetap agar tata letak tidak bergeser. `id` dipasang di wadah supaya tautan jangkar tetap berfungsi
 * sebelum isinya termuat.
 */
export function Malas({
  id,
  tinggiMin,
  jarak = '600px',
  children,
  className,
}: {
  id?: string;
  tinggiMin: string;
  jarak?: string;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [muat, setMuat] = useState(typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const el = ref.current;
    if (muat || !el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setMuat(true);
          io.disconnect();
        }
      },
      { rootMargin: jarak },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [muat, jarak]);

  return (
    <div
      ref={ref}
      id={id}
      tabIndex={id ? -1 : undefined}
      className={className}
      style={{ minHeight: muat ? undefined : tinggiMin }}
    >
      {muat && (
        <Suspense fallback={<div style={{ minHeight: tinggiMin }} aria-hidden="true" />}>
          {children}
        </Suspense>
      )}
    </div>
  );
}

/** Menunda render sampai setelah muat awal (LCP) agar ilustrasi tidak bersaing dengan judul hero. */
export function useSetelahMuat(): boolean {
  const [siap, setSiap] = useState(false);
  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (n: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setSiap(true), { timeout: 1500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = setTimeout(() => setSiap(true), 300);
    return () => clearTimeout(t);
  }, []);
  return siap;
}
