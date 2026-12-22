import type { ReactNode } from 'react';

/** Pil eyebrow: titik oranye + teks mono kapital. Bukan heading (design-brief 7.1). */
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="eyebrow">
      <span className="eyebrow-titik" aria-hidden="true" />
      {children}
    </p>
  );
}
