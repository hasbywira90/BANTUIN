import { SidebarSimpleIcon as SidebarSimple } from '@phosphor-icons/react/dist/csr/SidebarSimple';
import { useId } from 'react';
import { ChatUmum } from './ChatUmum.js';

/** Panel chat Cilin di kanan untuk layar ≥ 1024 px, dapat diciutkan (DESIGN 11). */
export function PanelCilin({ ciut, onUbah }: { ciut: boolean; onUbah: (ciut: boolean) => void }) {
  const id = useId();
  if (ciut) {
    return (
      <button
        type="button"
        className="panel-cilin-buka tombol tombol-garis tombol-sm"
        aria-expanded={false}
        aria-controls={id}
        onClick={() => onUbah(false)}
      >
        <SidebarSimple size={20} aria-hidden="true" />
        Chat Cilin
      </button>
    );
  }
  return (
    <aside className="panel-cilin" id={id} aria-labelledby={`${id}-judul`}>
      <div className="panel-cilin-kepala">
        <h2 id={`${id}-judul`}>Chat Cilin</h2>
        <button
          type="button"
          className="tombol-ikon"
          aria-label="Ciutkan panel Cilin"
          aria-expanded
          aria-controls={id}
          onClick={() => onUbah(true)}
        >
          <SidebarSimple size={22} aria-hidden="true" />
        </button>
      </div>
      <ChatUmum judulId={`${id}-judul`} />
    </aside>
  );
}
