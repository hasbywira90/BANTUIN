import { ReactLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';
import type { ReactNode } from 'react';
import { lenisLanding } from '../../hooks/useGulirLanding.js';
import { useGerakDikurangi } from '../../hooks/useMediaQuery.js';

/**
 * Kehalusan gulir roda/touchpad: makin kecil makin "meluncur". 0,1 (bawaan Lenis) terasa nyaris
 * sama dengan gulir biasa; 0,07 lebih melayang tapi masih responsif.
 */
export const LERP_LANDING = 0.07;

/**
 * Pembungkus gulir halus Lenis, hanya di landing (design-brief 9.1, ADR-016).
 * Dengan `prefers-reduced-motion: reduce` Lenis tidak dipasang sama sekali.
 */
export function LandingLayout({ children }: { children: ReactNode }) {
  const kurangiGerak = useGerakDikurangi();
  if (kurangiGerak) return <>{children}</>;
  return (
    <ReactLenis
      ref={lenisLanding}
      root
      options={{
        lerp: LERP_LANDING,
        smoothWheel: true,
        syncTouch: false,
        anchors: true,
        // Panel demo yang bisa digulir bergulir sendiri; bila isinya pendek atau sudah mentok,
        // roda mouse menggulir halaman (bukan macet seperti dengan data-lenis-prevent).
        allowNestedScroll: true,
      }}
    >
      {children}
    </ReactLenis>
  );
}
