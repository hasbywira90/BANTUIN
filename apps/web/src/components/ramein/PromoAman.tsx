import './ramein.css';
import { CalculatorIcon as Calculator } from '@phosphor-icons/react/dist/csr/Calculator';
import { ShieldCheckIcon as ShieldCheck } from '@phosphor-icons/react/dist/csr/ShieldCheck';
import { WarningCircleIcon as WarningCircle } from '@phosphor-icons/react/dist/csr/WarningCircle';
import {
  batasPromo,
  hargaSetelahDiskon,
  nilaiPromo,
  pilihanDiskon,
  type PromoKonten,
} from '@bantuin/shared';
import { useId } from 'react';
import { Link } from 'react-router';
import { rupiah } from '../../lib/format.js';
import { Chip } from '../umum/Chip.js';

/** Diskon yang dipilih hanya berlaku bila masih termasuk pilihan aman untuk harga dan HPP ini. */
export function promoBerlaku(
  hargaJual: number | null,
  hppPerUnit: number | null,
  diskonPersen: number | null,
): PromoKonten | undefined {
  if (!hargaJual || !hppPerUnit || !diskonPersen) return undefined;
  if (!pilihanDiskon(batasPromo(hargaJual, hppPerUnit)).includes(diskonPersen)) return undefined;
  return { diskonPersen, hargaPromo: hargaSetelahDiskon(hargaJual, diskonPersen) };
}

export interface PropsPromoAman {
  hargaJual: number | null;
  /** `null` = produk belum punya HPP. */
  hppPerUnit: number | null;
  diskonPersen: number | null;
  onUbah: (diskonPersen: number | null) => void;
}

/**
 * Promo Aman (PRD RAM-09): batas diskon dari HPP Catetin, dihitung `batasPromo`.
 * Hanya diskon yang masih untung yang ditawarkan; AI menerima angka jadi.
 */
export function PromoAman({ hargaJual, hppPerUnit, diskonPersen, onUbah }: PropsPromoAman) {
  const id = useId();
  if (!hargaJual) return null;

  if (hppPerUnit === null) {
    return (
      <div className="promo-aman tumpuk-rapat" data-testid="promo-aman">
        <span className="label">Promo Aman</span>
        <p className="teks-kecil teks-muted">
          Belum ada HPP untuk produk ini, jadi aku belum bisa hitung batas diskon yang aman.
        </p>
        <Link className="tombol tombol-teks tombol-sm" to="/app/catetin/hpp">
          <Calculator size={18} aria-hidden="true" />
          Hitung HPP dulu
        </Link>
      </div>
    );
  }

  const batas = batasPromo(hargaJual, hppPerUnit);
  const pilihan = pilihanDiskon(batas);
  const aktif = promoBerlaku(hargaJual, hppPerUnit, diskonPersen);
  const nilai = aktif ? nilaiPromo(hargaJual, hppPerUnit, aktif.diskonPersen) : null;

  if (!batas || pilihan.length === 0) {
    return (
      <div className="promo-aman tumpuk-rapat" data-testid="promo-aman">
        <span className="label">Promo Aman</span>
        <p className="peringatan" role="note">
          <WarningCircle size={20} weight="bold" aria-hidden="true" />
          <span>
            Modal per produk {rupiah(Math.round(hppPerUnit))}, harganya sudah dekat modal. Belum ada
            ruang diskon yang aman, Kak.
          </span>
        </p>
      </div>
    );
  }

  const maks = batas.diskonMaksPersen;
  return (
    <div
      className="promo-aman tumpuk-rapat"
      role="group"
      aria-labelledby={`${id}-judul`}
      data-testid="promo-aman"
    >
      <span className="label" id={`${id}-judul`}>
        Promo Aman
      </span>
      <p className="teks-kecil teks-muted" data-testid="batas-promo">
        Modal per produk {rupiah(Math.round(hppPerUnit))}. Diskon paling besar yang masih untung:{' '}
        <strong>
          {maks}% ({rupiah(hargaSetelahDiskon(hargaJual, maks))})
        </strong>
        .
      </p>
      <div className="baris">
        <Chip aktif={!aktif} onClick={() => onUbah(null)}>
          Tanpa diskon
        </Chip>
        {pilihan.map((d) => (
          <Chip key={d} aktif={aktif?.diskonPersen === d} onClick={() => onUbah(d)}>
            Diskon {d}%
          </Chip>
        ))}
      </div>
      {nilai && (
        <p className="status-promo teks-kecil" role="status">
          <ShieldCheck size={18} weight="bold" aria-hidden="true" />
          <span>
            Harga promo <strong>{rupiah(nilai.hargaPromo)}</strong>, masih untung{' '}
            {rupiah(Math.round(nilai.untungPerUnit))} per produk.
          </span>
        </p>
      )}
    </div>
  );
}
