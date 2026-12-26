import { ArrowDownIcon as ArrowDown } from '@phosphor-icons/react/dist/csr/ArrowDown';
import { ArrowUpIcon as ArrowUp } from '@phosphor-icons/react/dist/csr/ArrowUp';
import { PencilSimpleIcon as PencilSimple } from '@phosphor-icons/react/dist/csr/PencilSimple';
import { TrashIcon as Trash } from '@phosphor-icons/react/dist/csr/Trash';
import { WarningCircleIcon as WarningCircle } from '@phosphor-icons/react/dist/csr/WarningCircle';
import type { TipeTransaksi } from '@bantuin/shared';
import { angka, rupiah } from '../../lib/format.js';

export interface PropsBarisTransaksi {
  tipe: TipeTransaksi;
  item: string;
  jumlah: number | null;
  hargaSatuan: number | null;
  total: number | null;
  pribadi?: boolean;
  ragu?: boolean;
  keterangan?: string;
  onEdit?: () => void;
  onHapus?: () => void;
}

/** Baris transaksi (DESIGN 5): ikon tipe, nama, jumlah × harga, total, tombol Edit/Hapus 44 px. */
export function BarisTransaksi({
  tipe,
  item,
  jumlah,
  hargaSatuan,
  total,
  pribadi,
  ragu,
  keterangan,
  onEdit,
  onHapus,
}: PropsBarisTransaksi) {
  const Ikon = tipe === 'masuk' ? ArrowUp : ArrowDown;
  const label = tipe === 'masuk' ? 'Masuk' : 'Keluar';
  const nama = item || 'Tanpa nama';
  return (
    <li className={['baris-transaksi', ragu && 'baris-ragu'].filter(Boolean).join(' ')}>
      <span className={`ikon-tipe ikon-${tipe}`}>
        <Ikon size={18} weight="bold" aria-hidden="true" />
        <span className="sr-only">{label}</span>
      </span>
      <div className="baris-transaksi-isi">
        <p className="baris-transaksi-nama">
          <span aria-hidden="true" className="teks-kecil teks-muted">
            {label}{' '}
          </span>
          {nama}
          {pribadi && <span className="tag-pribadi">Pribadi</span>}
        </p>
        <p className="teks-kecil teks-muted uang">
          {jumlah === null ? '?' : angka(jumlah)} ×{' '}
          {hargaSatuan === null ? '…' : rupiah(hargaSatuan)}
          {keterangan && ` · ${keterangan}`}
        </p>
        {ragu && (
          <p className="label-ragu">
            <WarningCircle size={16} weight="bold" aria-hidden="true" /> Cek dulu ya
          </p>
        )}
      </div>
      <p className="baris-transaksi-total uang">
        {total === null ? 'Belum ada harga' : rupiah(total)}
      </p>
      {(onEdit || onHapus) && (
        <div className="baris-transaksi-aksi">
          {onEdit && (
            <button
              type="button"
              className="tombol-ikon"
              onClick={onEdit}
              aria-label={`Edit ${nama}`}
            >
              <PencilSimple size={20} aria-hidden="true" />
            </button>
          )}
          {onHapus && (
            <button
              type="button"
              className="tombol-ikon tombol-ikon-bahaya"
              onClick={onHapus}
              aria-label={`Hapus ${nama}`}
            >
              <Trash size={20} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </li>
  );
}
