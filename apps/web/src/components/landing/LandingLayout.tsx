import { ReactLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';
import type { ReactNode } from 'react';
import { useGerakDikurangi } from '../../hooks/useMediaQuery.js';
import { OFFSET_KEPALA } from '../../hooks/useGulirLanding.js';

/**
 * Pembungkus gulir halus Lenis, hanya di landing (design-brief 9.1, ADR-016).
 * Dengan `prefers-reduced-motion: reduce` Lenis tidak dipasang sama sekali.
 */
export function LandingLayout({ children }: { children: ReactNode }) {
  const kurangiGerak = useGerakDikurangi();
  if (kurangiGerak) return <>{children}</>;
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: false,
        anchors: { offset: OFFSET_KEPALA },
      }}
    >
      {children}
    </ReactLenis>
  );
}
