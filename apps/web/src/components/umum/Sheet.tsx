import { XIcon as X } from '@phosphor-icons/react/dist/csr/X';
import { useEffect, useId, useRef, type ReactNode } from 'react';

export interface PropsSheet {
  buka: boolean;
  onTutup: () => void;
  judul: string;
  children: ReactNode;
  /** Tombol aksi di bagian bawah sheet. */
  aksi?: ReactNode;
}

/**
 * Sheet bawah memakai `<dialog>` modal (DESIGN 5): fokus terkunci di dalam,
 * Esc menutup, fokus kembali ke pemicu. Di desktop tampil sebagai dialog tengah.
 */
export function Sheet({ buka, onTutup, judul, children, aksi }: PropsSheet) {
  const ref = useRef<HTMLDialogElement>(null);
  const pemicu = useRef<Element | null>(null);
  const idJudul = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (buka && !d.open) {
      pemicu.current = document.activeElement;
      d.showModal();
    } else if (!buka && d.open) {
      d.close();
    }
  }, [buka]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const saatTutup = () => {
      const el = pemicu.current;
      if (el instanceof HTMLElement && el.isConnected) el.focus();
    };
    d.addEventListener('close', saatTutup);
    return () => d.removeEventListener('close', saatTutup);
  }, []);

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby={idJudul}
      onCancel={(e) => {
        e.preventDefault();
        onTutup();
      }}
      onClick={(e) => {
        // Ketuk latar di luar isi menutup sheet.
        if (e.target === e.currentTarget) onTutup();
      }}
    >
      {buka && (
        <div className="sheet-isi">
          <div className="sheet-pegangan" aria-hidden="true" />
          <div className="sheet-kepala">
            <h2 id={idJudul}>{judul}</h2>
            <button type="button" className="tombol-ikon" onClick={onTutup} aria-label="Tutup">
              <X size={24} aria-hidden="true" />
            </button>
          </div>
          <div className="sheet-badan">{children}</div>
          {aksi && <div className="sheet-aksi">{aksi}</div>}
        </div>
      )}
    </dialog>
  );
}
