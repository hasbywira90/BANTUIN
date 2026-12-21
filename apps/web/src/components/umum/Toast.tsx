import {
  createContext,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export interface OpsiToast {
  pesan: string;
  /** Bila ada, toast menampilkan tombol Urungkan. */
  urungkan?: () => void;
  durasiMs?: number;
}

interface IsiToast extends OpsiToast {
  id: number;
}

const KonteksToast = createContext<(opsi: OpsiToast) => void>(() => {});

export const DURASI_TOAST = 4000;
export const DURASI_URUNGKAN = 5000;

/** Toast di atas navigasi bawah, `role="status"` (DESIGN 5). Satu toast sekaligus. */
export function PenyediaToast({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<IsiToast | null>(null);
  const nomor = useRef(0);

  const tampilkan = useCallback((opsi: OpsiToast) => {
    nomor.current += 1;
    setToast({ ...opsi, id: nomor.current });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const durasi = toast.durasiMs ?? (toast.urungkan ? DURASI_URUNGKAN : DURASI_TOAST);
    const t = setTimeout(() => setToast((s) => (s?.id === toast.id ? null : s)), durasi);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <KonteksToast value={tampilkan}>
      {children}
      <div className="toast-wadah" role="status" aria-live="polite">
        {toast && (
          <div className="toast" key={toast.id}>
            <span>{toast.pesan}</span>
            {toast.urungkan && (
              <button
                type="button"
                className="toast-aksi"
                onClick={() => {
                  toast.urungkan?.();
                  setToast(null);
                }}
              >
                Urungkan
              </button>
            )}
          </div>
        )}
      </div>
    </KonteksToast>
  );
}

export const useToast = () => use(KonteksToast);
