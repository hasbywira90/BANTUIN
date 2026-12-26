import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Memuat anak (komponen `lazy`) saat wadah mendekati layar (ADR-015). Wadah punya tinggi minimum
 * setinggi isinya, supaya tata letak tidak bergeser saat isi datang.
 */
export function Malas({
  tinggiMin,
  jarak = '600px',
  children,
  className,
}: {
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
    <div ref={ref} className={className} style={{ minHeight: muat ? undefined : tinggiMin }}>
      {muat && (
        <Suspense fallback={<div style={{ minHeight: tinggiMin }} aria-hidden="true" />}>
          {children}
        </Suspense>
      )}
    </div>
  );
}
