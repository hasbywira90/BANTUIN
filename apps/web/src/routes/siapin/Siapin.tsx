import '../../components/siapin/siapin.css';
import { WarningCircleIcon as WarningCircle } from '@phosphor-icons/react/dist/csr/WarningCircle';
import { Outlet } from 'react-router';
import { TEKS } from '../../lib/teks.js';

/** Kerangka Siapin: peringatan "Syarat bisa berubah" tampil di semua halaman (PR-004). */
export function Siapin() {
  return (
    <div className="tumpuk kerangka-siapin">
      <Outlet />
      <p className="peringatan" role="note">
        <WarningCircle size={20} weight="bold" aria-hidden="true" />
        {TEKS.peringatanSiapin}
      </p>
    </div>
  );
}
