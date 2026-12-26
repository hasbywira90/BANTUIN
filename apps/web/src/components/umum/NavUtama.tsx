import { ChatCircleDotsIcon as ChatCircleDots } from '@phosphor-icons/react/dist/csr/ChatCircleDots';
import { FolderOpenIcon as FolderOpen } from '@phosphor-icons/react/dist/csr/FolderOpen';
import { GearIcon as Gear } from '@phosphor-icons/react/dist/csr/Gear';
import { HouseIcon as House } from '@phosphor-icons/react/dist/csr/House';
import { MegaphoneIcon as Megaphone } from '@phosphor-icons/react/dist/csr/Megaphone';
import { NotePencilIcon as NotePencil } from '@phosphor-icons/react/dist/csr/NotePencil';
import type { Icon } from '@phosphor-icons/react';
import { Link, NavLink } from 'react-router';

interface ItemNav {
  ke: string;
  label: string;
  Ikon: Icon;
  akhir?: boolean;
  hanyaRel?: boolean;
}

const ITEM: ItemNav[] = [
  { ke: '/app', label: 'Beranda', Ikon: House, akhir: true },
  { ke: '/app/catetin', label: 'Catetin', Ikon: NotePencil },
  { ke: '/app/ramein', label: 'Ramein', Ikon: Megaphone },
  { ke: '/app/siapin', label: 'Siapin', Ikon: FolderOpen },
  { ke: '/app/cilin', label: 'Cilin', Ikon: ChatCircleDots },
  { ke: '/app/pengaturan', label: 'Pengaturan', Ikon: Gear, hanyaRel: true },
];

/**
 * Navigasi utama: 5 tab bawah di ponsel/tablet, rel kiri (ikon + label) di desktop (DESIGN 5, 11).
 * Label selalu tampil; tab aktif memakai ikon `fill`.
 */
export function NavUtama() {
  return (
    <nav className="nav-utama" aria-label="Navigasi utama">
      <Link className="merek-rel" to="/">
        BANTUIN
      </Link>
      <ul>
        {ITEM.map(({ ke, label, Ikon, akhir, hanyaRel }) => (
          <li key={ke} className={hanyaRel ? 'hanya-rel' : undefined}>
            <NavLink
              to={ke}
              end={akhir}
              className="nav-item"
              onPointerDown={(e) => {
                if (!e.isPrimary || e.pointerType === 'mouse') return;
                e.currentTarget.setPointerCapture(e.pointerId);
                e.currentTarget.dataset.tekan = '';
              }}
              onLostPointerCapture={(e) => {
                delete e.currentTarget.dataset.tekan;
              }}
            >
              {({ isActive }) => (
                <>
                  <span className="nav-ikon">
                    <Ikon size={24} weight={isActive ? 'fill' : 'regular'} aria-hidden="true" />
                  </span>
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
