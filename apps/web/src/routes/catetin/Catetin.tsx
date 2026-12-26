import { CalculatorIcon as Calculator } from '@phosphor-icons/react/dist/csr/Calculator';
import { ChartBarIcon as ChartBar } from '@phosphor-icons/react/dist/csr/ChartBar';
import { ChatCircleDotsIcon as ChatCircleDots } from '@phosphor-icons/react/dist/csr/ChatCircleDots';
import { ClockCounterClockwiseIcon as ClockCounterClockwise } from '@phosphor-icons/react/dist/csr/ClockCounterClockwise';
import { PencilSimpleIcon as PencilSimple } from '@phosphor-icons/react/dist/csr/PencilSimple';
import { StorefrontIcon as Storefront } from '@phosphor-icons/react/dist/csr/Storefront';
import '../../components/catetin/catetin.css';
import { NavLink, Outlet } from 'react-router';
import { KepalaModul } from '../../components/umum/KepalaModul.js';
import { useJudulHalaman } from '../../hooks/useJudulHalaman.js';

const TAB = [
  { ke: '/app/catetin', label: 'Catat', Ikon: ChatCircleDots, akhir: true },
  { ke: '/app/catetin/manual', label: 'Manual', Ikon: PencilSimple },
  { ke: '/app/catetin/riwayat', label: 'Riwayat', Ikon: ClockCounterClockwise },
  { ke: '/app/catetin/laporan', label: 'Laporan', Ikon: ChartBar },
  { ke: '/app/catetin/hpp', label: 'HPP', Ikon: Calculator },
  { ke: '/app/catetin/tutup', label: 'Tutup toko', Ikon: Storefront },
] as const;

/** Kerangka modul Catetin dengan tab sub-rute (SDD 5.1). */
export function Catetin() {
  const judul = useJudulHalaman();
  return (
    <>
      <KepalaModul modul="catetin" judul="Catetin" lede="Buku transaksi" ringkas />
      <nav aria-label="Menu Catetin">
        <div className="tab-modul menu-catetin">
          {TAB.map(({ ke, label, Ikon, ...rest }) => (
            <NavLink key={ke} to={ke} end={'akhir' in rest}>
              <Ikon size={20} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
      {/* Kepala halaman tidak berubah saat pindah tab, jadi isinya diumumkan di sini. */}
      <p className="sr-only" role="status">
        {judul}
      </p>
      <Outlet />
    </>
  );
}
