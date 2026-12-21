import { CheckCircleIcon as CheckCircle } from '@phosphor-icons/react/dist/csr/CheckCircle';
import { WarningCircleIcon as WarningCircle } from '@phosphor-icons/react/dist/csr/WarningCircle';
import { XCircleIcon as XCircle } from '@phosphor-icons/react/dist/csr/XCircle';

export type NadaStatus = 'aman' | 'perhatian' | 'bahaya';

const IKON = { aman: CheckCircle, perhatian: WarningCircle, bahaya: XCircle } as const;

/** Status selalu ikon + teks + warna (DESIGN 5). */
export function LencanaStatus({ nada, children }: { nada: NadaStatus; children: string }) {
  const Ikon = IKON[nada];
  return (
    <span className={`lencana lencana-${nada}`}>
      <Ikon size={18} weight="bold" aria-hidden="true" />
      {children}
    </span>
  );
}
