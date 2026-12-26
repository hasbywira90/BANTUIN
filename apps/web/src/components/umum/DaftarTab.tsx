import type { KeyboardEvent } from 'react';

export interface PilihanTab<T extends string> {
  nilai: T;
  judul: string;
}

export const idTab = (dasar: string, nilai: string) => `${dasar}-tab-${nilai}`;
export const idPanelTab = (dasar: string, nilai: string) => `${dasar}-panel-${nilai}`;

/**
 * Daftar tab WAI-ARIA dengan tabindex bergulir (panah kiri/kanan, Home, End).
 * Panel dirender pemanggil dengan `role="tabpanel"` dan id dari `idPanelTab`.
 */
export function DaftarTab<T extends string>({
  label,
  idDasar,
  pilihan,
  aktif,
  onPilih,
}: {
  label: string;
  idDasar: string;
  pilihan: readonly PilihanTab<T>[];
  aktif: T;
  onPilih: (nilai: T) => void;
}) {
  const pindah = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = pilihan.findIndex((p) => p.nilai === aktif);
    const ke =
      e.key === 'ArrowRight'
        ? (i + 1) % pilihan.length
        : e.key === 'ArrowLeft'
          ? (i - 1 + pilihan.length) % pilihan.length
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? pilihan.length - 1
              : -1;
    if (ke < 0) return;
    e.preventDefault();
    const nilai = pilihan[ke]!.nilai;
    onPilih(nilai);
    document.getElementById(idTab(idDasar, nilai))?.focus();
  };

  return (
    <div className="tab-modul" role="tablist" aria-label={label} onKeyDown={pindah}>
      {pilihan.map((p) => (
        <button
          key={p.nilai}
          type="button"
          role="tab"
          id={idTab(idDasar, p.nilai)}
          aria-controls={idPanelTab(idDasar, p.nilai)}
          aria-selected={p.nilai === aktif}
          tabIndex={p.nilai === aktif ? 0 : -1}
          onClick={() => onPilih(p.nilai)}
        >
          {p.judul}
        </button>
      ))}
    </div>
  );
}
