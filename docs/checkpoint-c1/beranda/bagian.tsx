import { Link } from 'react-router';
import { GearIcon } from '@phosphor-icons/react/dist/csr/Gear';
import { ArrowDownLeftIcon } from '@phosphor-icons/react/dist/csr/ArrowDownLeft';
import { ArrowUpRightIcon } from '@phosphor-icons/react/dist/csr/ArrowUpRight';
import { CaretRightIcon } from '@phosphor-icons/react/dist/csr/CaretRight';
import { NotePencilIcon } from '@phosphor-icons/react/dist/csr/NotePencil';
import { StorefrontIcon } from '@phosphor-icons/react/dist/csr/Storefront';
import { CheckCircleIcon } from '@phosphor-icons/react/dist/csr/CheckCircle';
import { CircleIcon } from '@phosphor-icons/react/dist/csr/Circle';
import { cariAksi } from '@bantuin/shared';
import { MODUL } from '../../../apps/web/src/lib/modul.js';
import { rupiah } from '../../../apps/web/src/lib/format.js';
import { IkonModul } from '../../../apps/web/src/ilustrasi/ikon-modul.js';
import { langkah, laporan, selesai, tanggal } from './contoh.js';
import './beranda.css';

export function Salam() {
  return (
    <header className="c1-salam">
      <div>
        <p>
          {tanggal}
          <span>Contoh</span>
        </p>
        <h1>Halo, Kak!</h1>
      </div>
      <Link to="/app/pengaturan" aria-label="Pengaturan" className="tombol-ikon tombol-ikon-kartu">
        <GearIcon size={24} aria-hidden />
      </Link>
    </header>
  );
}

export function Saldo() {
  return (
    <section className="c1-saldo" aria-labelledby="saldo">
      <div className="baris-saldo">
        <h2 id="saldo">Untung bersih minggu ini</h2>
        <Link to="/app/catetin/laporan">
          Laporan <CaretRightIcon weight="bold" aria-hidden />
        </Link>
      </div>
      <p className="c1-nominal">{rupiah(laporan.labaBersih)}</p>
      <dl>
        <div>
          <dt>
            <ArrowDownLeftIcon aria-hidden weight="bold" />
            Masuk
          </dt>
          <dd>{rupiah(laporan.pemasukan)}</dd>
        </div>
        <div>
          <dt>
            <ArrowUpRightIcon aria-hidden weight="bold" />
            Keluar
          </dt>
          <dd>{rupiah(laporan.pengeluaran)}</dd>
        </div>
      </dl>
    </section>
  );
}

export function Pintasan() {
  return (
    <div className="c1-pintasan">
      <Link className="tombol tombol-utama" to="/app/catetin">
        <NotePencilIcon size={21} aria-hidden /> Catat transaksi
      </Link>
      <Link className="tombol tombol-garis" to="/app/catetin/tutup">
        <StorefrontIcon size={21} aria-hidden /> Tutup toko
      </Link>
    </div>
  );
}

export function Rencana() {
  return (
    <details className="c1-rencana">
      <summary>
        <span className="c1-judul">Rencana minggu ini</span>
        <span className="c1-hitungan">
          {selesai} dari {langkah.length} <CaretRightIcon weight="bold" aria-hidden />
        </span>
        <span className="c1-progres" aria-hidden>
          {langkah.map((l, i) => (
            <span key={l.aksiId} data-penuh={i < selesai || undefined} />
          ))}
        </span>
      </summary>
      <ul>
        {langkah.map((l) => {
          const tugas = cariAksi(l.aksiId)!;
          const sudah = l.tercatat;
          return (
            <li key={tugas.id}>
              <Link to={tugas.rute}>
                {sudah ? (
                  <CheckCircleIcon weight="fill" size={20} aria-hidden />
                ) : (
                  <CircleIcon size={20} aria-hidden />
                )}
                <span>
                  {tugas.judul}
                  {sudah && <strong> · Tercatat</strong>}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </details>
  );
}

export function Modul() {
  return (
    <nav aria-label="Bantuan usaha" className="c1-modul">
      <h2 className="c1-judul">Mau dibantu apa?</h2>
      <div>
        {MODUL.map((m) => (
          <Link key={m.id} to={'/app/' + m.id}>
            <IkonModul modul={m.id} ukuran={38} />
            {m.nama}
          </Link>
        ))}
      </div>
    </nav>
  );
}
