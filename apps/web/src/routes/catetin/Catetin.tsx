import { CalculatorIcon as Calculator } from '@phosphor-icons/react/dist/csr/Calculator';
import { ChartBarIcon as ChartBar } from '@phosphor-icons/react/dist/csr/ChartBar';
import { ChatCircleDotsIcon as ChatCircleDots } from '@phosphor-icons/react/dist/csr/ChatCircleDots';
import { ClockCounterClockwiseIcon as ClockCounterClockwise } from '@phosphor-icons/react/dist/csr/ClockCounterClockwise';
import { PencilSimpleIcon as PencilSimple } from '@phosphor-icons/react/dist/csr/PencilSimple';
import { StorefrontIcon as Storefront } from '@phosphor-icons/react/dist/csr/Storefront';
import { NavLink, Outlet } from 'react-router';
import { KepalaModul } from '../../components/umum/KepalaModul.js';

const TAB = [
  { ke: '/app/catetin', label: 'Catat', Ikon: ChatCircleDots, akhir: true },
  { ke: '/app/catetin/tutup', label: 'Tutup toko', Ikon: Storefront },
  { ke: '/app/catetin/manual', label: 'Manual', Ikon: PencilSimple },
  { ke: '/app/catetin/riwayat', label: 'Riwayat', Ikon: ClockCounterClockwise },
  { ke: '/app/catetin/laporan', label: 'Laporan', Ikon: ChartBar },
  { ke: '/app/catetin/hpp', label: 'HPP', Ikon: Calculator },
] as const;

/** Kerangka modul Catetin dengan tab sub-rute (SDD 5.1). */
export function Catetin() {
  return (
    <>
      <KepalaModul
        modul="catetin"
        eyebrow="02 · Catetin"
        judul="Catat jualan,"
        tekan="tahu untungnya."
        lede="Ceritakan saja penjualan dan belanjamu. Angkanya dihitung kode, bukan ditebak AI."
        ringkas
      />
      <nav aria-label="Menu Catetin">
        <div className="tab-modul">
          {TAB.map(({ ke, label, Ikon, ...rest }) => (
            <NavLink key={ke} to={ke} end={'akhir' in rest}>
              <Ikon size={20} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
      <Outlet />
    </>
  );
}
