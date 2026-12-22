import type { ReactNode } from 'react';

/** Dua panel jendela demo: chat di kiri (role="log") dan hasil di kanan; di ponsel bertumpuk (design-brief 5.2). */
export function KerangkaTab({
  chat,
  chip,
  hasil,
}: {
  chat: ReactNode;
  chip: ReactNode;
  hasil: ReactNode;
}) {
  return (
    <div className="demo-isi">
      <div className="demo-chat">
        <div
          className="daftar-pesan demo-pesan"
          role="log"
          aria-live="polite"
          aria-label="Obrolan dengan Cilin"
          data-lenis-prevent
        >
          {chat}
        </div>
        <div className="demo-chip" aria-label="Contoh yang bisa dicoba">
          {chip}
        </div>
      </div>
      <aside className="demo-hasil" aria-label="Hasil" data-lenis-prevent>
        {hasil}
      </aside>
    </div>
  );
}
