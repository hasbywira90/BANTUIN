import type { HarianLaporan } from '@bantuin/shared';
import { useId } from 'react';
import { namaHariPendek, rupiah, tanggalPendek } from '../../lib/format.js';
import './grafik.css';

const TINGGI = 120;
const LEBAR_KELOMPOK = 28;
const LEBAR_BATANG = 10;
const RUANG_LABEL = 16;
/** Lebar minimum sumbu dalam jumlah kelompok: laporan harian tetap berproporsi seperti mingguan. */
const KELOMPOK_MIN = 7;

/**
 * Grafik batang masuk/keluar per hari, SVG buatan sendiri (ADR-009),
 * dengan tabel alternatif untuk pembaca layar (DESIGN 8.4).
 */
export function GrafikBatang({
  data,
  tanpaTabel = false,
}: {
  data: readonly HarianLaporan[];
  /** Untuk tampilan contoh yang angkanya sudah tertulis di dekatnya: tabel alternatif dihilangkan. */
  tanpaTabel?: boolean;
}) {
  const id = useId();
  const maks = Math.max(1, ...data.flatMap((d) => [d.pemasukan, d.pengeluaran]));
  const lebar = Math.max(data.length, KELOMPOK_MIN) * LEBAR_KELOMPOK;
  const geser = (lebar - data.length * LEBAR_KELOMPOK) / 2;
  const tinggiBatang = (n: number) => (n / maks) * (TINGGI - RUANG_LABEL);
  const labelHari = data.length <= 7 ? namaHariPendek : (t: string) => t.slice(8);
  const tampilLabel = (i: number) => data.length <= 7 || i % 5 === 0 || i === data.length - 1;

  return (
    <figure className="tumpuk" aria-labelledby={`${id}-judul`}>
      <figcaption id={`${id}-judul`} className="label">
        Masuk dan keluar per hari
      </figcaption>
      <div className="legenda" aria-hidden="true">
        <span className="legenda-masuk">Masuk</span>
        <span className="legenda-keluar">Keluar</span>
      </div>
      <svg
        className="grafik"
        viewBox={`0 0 ${lebar} ${TINGGI}`}
        role="img"
        aria-label={
          tanpaTabel
            ? 'Grafik batang masuk dan keluar per hari.'
            : 'Grafik batang masuk dan keluar per hari. Rinciannya ada di tabel di bawah.'
        }
      >
        <line
          className="garis-dasar"
          x1="0"
          x2={lebar}
          y1={TINGGI - RUANG_LABEL}
          y2={TINGGI - RUANG_LABEL}
        />
        {data.map((d, i) => {
          const x = geser + i * LEBAR_KELOMPOK + (LEBAR_KELOMPOK - 2 * LEBAR_BATANG) / 2;
          const hMasuk = tinggiBatang(d.pemasukan);
          const hKeluar = tinggiBatang(d.pengeluaran);
          const dasar = TINGGI - RUANG_LABEL;
          return (
            <g key={d.tanggal}>
              <rect
                className="batang-masuk"
                x={x}
                y={dasar - hMasuk}
                width={LEBAR_BATANG}
                height={hMasuk}
                rx="2"
              />
              <rect
                className="batang-keluar"
                x={x + LEBAR_BATANG}
                y={dasar - hKeluar}
                width={LEBAR_BATANG}
                height={hKeluar}
                rx="2"
              />
              {tampilLabel(i) && (
                <text
                  x={geser + i * LEBAR_KELOMPOK + LEBAR_KELOMPOK / 2}
                  y={TINGGI - 4}
                  textAnchor="middle"
                >
                  {labelHari(d.tanggal)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {!tanpaTabel && (
        <details>
          <summary>Lihat tabel</summary>
          <table className="tabel">
            <caption className="sr-only">Masuk dan keluar per hari</caption>
            <thead>
              <tr>
                <th scope="col">Tanggal</th>
                <th scope="col" className="uang">
                  Masuk
                </th>
                <th scope="col" className="uang">
                  Keluar
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.tanggal}>
                  <th scope="row">{tanggalPendek(d.tanggal)}</th>
                  <td className="uang">{rupiah(d.pemasukan)}</td>
                  <td className="uang">{rupiah(d.pengeluaran)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
    </figure>
  );
}
