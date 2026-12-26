import { Link } from 'react-router';
import { ArrowRightIcon } from '@phosphor-icons/react/dist/csr/ArrowRight';
import { ArrowDownIcon } from '@phosphor-icons/react/dist/csr/ArrowDown';
import { LockKeyIcon } from '@phosphor-icons/react/dist/csr/LockKey';
import { useGulirKe } from '../../../apps/web/src/hooks/useGulirLanding.js';
import './hero.css';

export function Aksi({ contoh = false }: { contoh?: boolean }) {
  const gulirKe = useGulirKe();
  const tujuan = contoh ? 'demo' : 'cara-kerja';
  return (
    <>
      <div className="c1-aksi">
        <Link to="/app" className="tombol tombol-utama">
          Coba BANTUIN <ArrowRightIcon weight="bold" aria-hidden />
        </Link>
        <a
          href={'#' + tujuan}
          className={contoh ? 'tombol tombol-garis' : 'tombol c1-cara'}
          onClick={(e) => {
            if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            if (contoh) {
              const catetin = document.querySelector<HTMLButtonElement>('#demo [role="tab"]');
              catetin?.click();
              catetin?.focus({ preventScroll: true });
            }
            gulirKe(tujuan);
          }}
        >
          {contoh ? 'Coba hitung' : 'Lihat cara kerja'} <ArrowDownIcon weight="bold" aria-hidden />
        </a>
      </div>
      <p className="c1-catatan">
        <LockKeyIcon aria-hidden weight="bold" /> Tanpa daftar akun. Data tersimpan di HP-mu.
      </p>
    </>
  );
}
export function Coretan() {
  return (
    <svg className="c1-coret" aria-hidden="true" viewBox="0 0 240 20" preserveAspectRatio="none">
      <path d="M3 14Q109 -5 234 6Q241 10 231 11Q124 5 4 18Z" fill="var(--orange-500)" />
      <path
        d="M48 17Q127 6 208 13"
        strokeWidth="2"
        stroke="var(--orange-500)"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}
