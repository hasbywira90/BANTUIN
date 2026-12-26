import { useEffect, useRef, type ReactNode } from 'react';
import { useGerakDikurangi } from '../../../hooks/useMediaQuery.js';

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
  const kurangiGerak = useGerakDikurangi();
  const obrolan = useRef<HTMLDivElement>(null);
  const terakhir = useRef<Element | null>(null);

  // Pesan baru setelah pengunjung mengetuk harus terlihat, termasuk tombol Simpan di draf.
  useEffect(() => {
    const ujung = obrolan.current?.lastElementChild ?? null;
    if (terakhir.current && ujung !== terakhir.current) {
      ujung?.scrollIntoView?.({ block: 'nearest', behavior: kurangiGerak ? 'auto' : 'smooth' });
    }
    terakhir.current = ujung;
  });

  return (
    <div className="demo-isi">
      <div className="demo-chat">
        <div
          ref={obrolan}
          className="daftar-pesan demo-pesan"
          role="log"
          aria-live="polite"
          aria-label="Obrolan dengan Cilin"
        >
          {chat}
        </div>
        <div className="demo-chip" role="group" aria-label="Contoh yang bisa dicoba">
          {chip}
        </div>
      </div>
      <aside className="demo-hasil" aria-label="Hasil">
        {hasil}
      </aside>
    </div>
  );
}
