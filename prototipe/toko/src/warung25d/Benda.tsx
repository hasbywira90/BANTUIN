/** Lima benda yang bereaksi pada aktivitas. Isinya selalu dari `Keadaan`; yang belum ada tetap kosong. */
import type { Ekspresi } from '@bantuin/shared';
import berhasil from '@web/aset/cilin/cilin-berhasil.svg';
import berpikir from '@web/aset/cilin/cilin-berpikir.svg';
import ragu from '@web/aset/cilin/cilin-ragu.svg';
import senang from '@web/aset/cilin/cilin-senang.svg';
import { rupiah } from '@web/lib/format.js';
import { LABEL_AREA } from '@web/lib/label.js';
import { pecahTeks, rupiahRingkas, ukuranMuat, type Keadaan } from '../inti/keadaan.js';
import {
  MAKS_BARIS_BUKU,
  MAKS_DIURUS,
  MAKS_MAP,
  MAKS_POSTER,
  SIMBOL_STATUS,
  WARNA as W,
} from '../inti/tata.js';
import { bidang, Datar, Kotak, Tabung } from './iso.js';

const KAYU = [W.kayu, W.kayuTengah, W.kayuTua] as const;
const isi = (n: number) => Array.from({ length: n }, (_, i) => i);

export function MejaKasir({ k }: { k: Keadaan['catetin'] }) {
  const ada = k.laporan.jumlahTransaksi > 0;
  return (
    <>
      <Kotak di={[1.9, 2.4, 0.15]} ukuran={[2.7, 0.95, 0.95]} warna={KAYU} />
      <Datar arah="kanan" di={[1.9, 3.35, 1.1]}>
        <path d="M0 9H135M34 9v38M68 9v38M101 9v38" fill="none" stroke={W.kayuTua} />
        <rect x="43" y="17" width="50" height="20" rx="4" fill={W.krem} />
        <text x="68" y="31.5" className="tulisan" fontSize="12">
          KASIR
        </text>
      </Datar>
      {/* Buku kas: satu garis per catatan hari ini, hijau masuk dan oranye keluar */}
      <Datar arah="lantai" di={[2.08, 2.5, 1.12]}>
        <path d="M0 3Q17-3 33 3 50-3 66 3V40Q50 34 33 40 17 34 0 40Z" fill={W.putih} />
        <path d="M33 3v37" fill="none" />
        {k.baris.slice(0, MAKS_BARIS_BUKU).map((t, i, semua) => (
          <path
            key={t.id}
            className={i === 0 ? 'baris-buku baru' : 'baris-buku'}
            d={`M${6 + 33 * Math.floor((semua.length - 1 - i) / 2)} ${13 + 11 * ((semua.length - 1 - i) % 2)}h21`}
            fill="none"
            stroke={t.tipe === 'masuk' ? W.catetin : W.oranye}
            strokeWidth="4.5"
          />
        ))}
      </Datar>
      {/* Mesin kasir: laci terdorong saat ada catatan baru */}
      <Kotak
        di={[3.62, 2.5, 1.1]}
        ukuran={[0.84, 0.66, 0.24]}
        warna={[W.hijau, W.hijau, W.hijau]}
      />
      <g className="laci">
        <Kotak
          di={[3.67, 2.55, 1.13]}
          ukuran={[0.74, 0.62, 0.18]}
          warna={[W.tinta, W.hijauDaun, W.hijau]}
        />
        <Tabung di={[3.85, 3.02, 1.31]} r={0.07} h={0.03} warna={[W.oranye, W.oranyeTua]} />
        <Tabung di={[4.1, 3.02, 1.31]} r={0.07} h={0.03} warna={[W.oranye, W.oranyeTua]} />
      </g>
      <Kotak
        di={[3.62, 2.5, 1.34]}
        ukuran={[0.84, 0.66, 0.34]}
        warna={[W.hijauDaun, '#3d7a62', W.hijau]}
      />
      <Kotak
        di={[3.72, 2.56, 1.68]}
        ukuran={[0.64, 0.2, 0.42]}
        warna={[W.kremTua, W.krem, W.batu]}
      />
      <Datar arah="kanan" di={[3.72, 2.76, 2.1]}>
        <rect x="3" y="3" width="26" height="15" rx="2" fill={ada ? W.hijauMuda : W.batu} />
        {ada && (
          <text
            x="16"
            y="13.4"
            className="tulisan"
            fontSize={ukuranMuat(rupiahRingkas(k.laporan.selisihKas), 7.4, 5)}
            fill={W.hijau}
          >
            {rupiahRingkas(k.laporan.selisihKas)}
          </text>
        )}
      </Datar>
      <Datar arah="lantai" di={[3.7, 2.86, 1.69]}>
        <path
          d="M4 3h5M14 3h5M24 3h5M4 9h5M14 9h5M24 9h5"
          fill="none"
          stroke={W.krem}
          strokeWidth="4"
        />
      </Datar>
    </>
  );
}

export function PapanCekin({ k }: { k: Keadaan['cekin'] }) {
  return (
    <Datar arah="kiri" di={[0.03, 3.72, 2.62]}>
      <rect x="-5" y="-5" width="142" height="92" rx="4" fill={W.kayuTengah} />
      <rect width="132" height="82" rx="2" fill={W.hijau} />
      <text x="66" y="14.5" className="tulisan" fontSize="10" fill={W.krem}>
        Kondisi usaha
      </text>
      {isi(4).map((i) => {
        const a = k?.area[i];
        const [x, y] = [5 + 62 * (i % 2), 21 + 30 * Math.floor(i / 2)];
        return a ? (
          <g key={`${k.id}-${a.area}`} className="kartu-area">
            <rect x={x} y={y} width="60" height="27" rx="3" fill={W.krem} />
            <circle cx={x + 11} cy={y + 13.5} r="8" fill={W[a.status]} />
            <path
              d={`M${x + 11} ${y + 13.5}${SIMBOL_STATUS[a.status]}`}
              fill="none"
              stroke={a.status === 'perlu_perhatian' ? W.tinta : W.putih}
              strokeWidth="2.2"
            />
            <text x={x + 21} y={y + 16} className="tulisan tulisan-kiri" fontSize="6.6">
              {LABEL_AREA[a.area]}
            </text>
          </g>
        ) : (
          <rect
            key={i}
            x={x + 1}
            y={y + 1}
            width="58"
            height="25"
            rx="3"
            fill="none"
            stroke={W.hijauDaun}
            strokeDasharray="4 4"
          />
        );
      })}
    </Datar>
  );
}

function Poster({
  p,
  x,
  baru,
}: {
  p: Keadaan['ramein']['poster'][number];
  x: number;
  baru: boolean;
}) {
  const baris = pecahTeks(p.nama, 9);
  return (
    <g className={baru ? 'poster baru' : 'poster'}>
      <rect x={x} width="44" height="50" rx="2" fill={W.krem} />
      <path d={`M${x} 2q0-2 2-2h40q2 0 2 2v12H${x}Z`} fill={W.oranye} />
      <path d={`m${x + 16} 5 9-3v10l-9-3h-3V5Zm12-1q3 3 0 6`} fill={W.krem} strokeWidth="1.2" />
      {baris.map((b, i) => (
        <text
          key={i}
          x={x + 22}
          y={(baris.length === 1 ? 29 : 25) + i * 9}
          className="tulisan"
          fontSize="8.4"
        >
          {b}
        </text>
      ))}
      {p.hargaJual !== null && (
        <text
          x={x + 22}
          y="45"
          className="tulisan"
          fontSize={ukuranMuat(rupiah(p.hargaJual), 7.6, 10)}
          fill={W.oranyeTua}
        >
          {rupiah(p.hargaJual)}
        </text>
      )}
    </g>
  );
}

function GelasTeh({ x, y }: { x: number; y: number }) {
  return (
    <>
      <Tabung di={[x, y, 1.66]} r={0.1} rAtas={0.14} h={0.36} warna={[W.krem, W.oranye]} />
      <path
        d={bidang([x + 0.02, y, 2], [x + 0.1, y - 0.02, 2.24])}
        fill="none"
        stroke={W.hijau}
        strokeWidth="2.4"
      />
    </>
  );
}

export function Etalase({ k }: { k: Keadaan['ramein'] }) {
  return (
    <>
      <Kotak di={[0.5, 4.85, 0.15]} ukuran={[3.2, 0.9, 0.4]} warna={KAYU} />
      <Kotak di={[0.5, 4.85, 0.55]} ukuran={[3.2, 0.9, 1.02]} warna={[W.kaca, W.kaca, '#c2dad0']} />
      <Datar arah="kanan" di={[0.5, 5.75, 1.57]}>
        <path d="M5 26H155" fill="none" stroke={W.putih} strokeWidth="3" />
        {isi(9).map((i) => (
          <rect
            key={i}
            x={9 + i * 16.4}
            y={i % 3 === 1 ? 12 : 15}
            width="11"
            height={i % 3 === 1 ? 13 : 10}
            rx="2"
            fill={[W.kayu, W.krem, W.hijauDaun][i % 3]}
            strokeWidth="1"
          />
        ))}
        {isi(8).map((i) => (
          <circle key={i} cx={16 + i * 18.4} cy="44" r="6" fill={W.kayu} strokeWidth="1" />
        ))}
        <path
          d="M12 47 40 4M96 48l28-44"
          fill="none"
          stroke={W.putih}
          strokeWidth="4"
          opacity=".7"
        />
      </Datar>
      <Kotak di={[0.42, 4.78, 1.57]} ukuran={[3.36, 1.04, 0.1]} warna={KAYU} />
      <Tabung di={[2.75, 5.2, 1.66]} r={0.25} h={0.46} warna={[W.oranye, W.kaca]} />
      <Tabung di={[2.75, 5.2, 2.1]} r={0.27} h={0.1} warna={[W.oranye, W.oranyeTua]} />
      <GelasTeh x={3.3} y={5.05} />
      <GelasTeh x={3.32} y={5.45} />
      <Datar arah="kanan" di={[0.56, 5.77, 1.56]}>
        {k.poster.slice(0, MAKS_POSTER).map((p, i) => (
          <Poster key={p.id} p={p} x={4 + i * 51} baru={i === 0} />
        ))}
      </Datar>
    </>
  );
}

/** Papan promosi di trotoar: sapaan, atau produk yang promosinya terakhir disimpan. */
export function PapanPromosi({ k }: { k: Keadaan['ramein'] }) {
  const p = k.poster[0];
  const baris = p ? pecahTeks(p.nama, 9) : ['Selamat', 'datang'];
  return (
    <>
      <path
        d={bidang([6.75, 3, 0], [7.2, 3, 1.35], [7.2, 4, 1.35], [6.75, 4, 0])}
        fill={W.kayuTua}
      />
      <g transform="matrix(.866 -.5 -.07 1 0 0)">
        <g transform={`translate(${papanX} ${papanY})`}>
          <path d="M2 60v12M48 60v12" fill="none" strokeWidth="4" stroke={W.kayuTua} />
          <rect width="50" height="62" rx="3" fill={W.kayuTengah} />
          <rect x="4" y="4" width="42" height="54" rx="2" fill={W.hijau} />
          <g key={p?.id ?? 'sapa'} className="tulisan-kapur" fill={W.krem} stroke="none">
            {baris.map((b, i) => (
              <text
                key={i}
                x="25"
                y={(p && baris.length === 1 ? 28 : 22) + i * 11}
                className="tulisan"
                fontSize="9"
                fill={W.krem}
              >
                {b}
              </text>
            ))}
            {p && p.hargaJual !== null && (
              <text
                x="25"
                y="48"
                className="tulisan"
                fontSize={ukuranMuat(rupiah(p.hargaJual), 8.4, 9)}
                fill="#ffc98f"
              >
                {rupiah(p.hargaJual)}
              </text>
            )}
          </g>
          {!p && <path d="M15 45q5-6 10 0t10 0" fill="none" stroke={W.oranye} strokeWidth="2.4" />}
        </g>
      </g>
    </>
  );
}
// Pojok kiri atas papan (7.25, 4, 1.4) sebelum dimiringkan.
const [papanX, papanY] = (() => {
  const [px, py] = [(7.25 - 4) * 43.301, (7.25 + 4) * 25 - 1.4 * 50];
  // balik matrix(.866 -.5 -.07 1): det = .866 - .035
  const det = 0.866 - 0.035;
  return [(px + 0.07 * py) / det, (0.5 * px + 0.866 * py) / det].map(
    (n) => Math.round(n * 10) / 10,
  );
})() as [number, number];

export function RakBerkas({ k }: { k: Keadaan['siapin'] }) {
  const siap = Math.min(k.siap, MAKS_MAP);
  return (
    <>
      <path
        d={bidang([5.95, 0.05, 0.15], [5.95, 0.65, 0.15], [5.95, 0.65, 2.45], [5.95, 0.05, 2.45])}
        fill={W.kayuTua}
      />
      <Datar arah="kanan" di={[3.5, 0.65, 2.45]}>
        <rect width="122.5" height="115" fill={W.kayu} />
        <path d="M5 5h112.5v32H5ZM5 42h112.5v32H5ZM5 79h112.5v31H5Z" fill={W.kayuTua} />
        {isi(siap).map((i) => (
          <g key={i} className={i === siap - 1 ? 'map baru' : 'map'}>
            <rect
              x={9 + (i % 5) * 21}
              y={(i < 5 ? 5 : 42) + 4}
              width="16"
              height="28"
              rx="2"
              fill={i % 2 ? '#9a82c0' : W.siapin}
            />
            <path
              d={`M${12 + (i % 5) * 21} ${(i < 5 ? 5 : 42) + 12}h10v8h-10Z`}
              fill={W.krem}
              strokeWidth="1"
            />
          </g>
        ))}
        {isi(Math.min(k.diurus, MAKS_DIURUS)).map((i) => (
          <g key={i} className="map">
            <rect
              x="12"
              y={103 - i * 6}
              width="44"
              height="6"
              rx="1"
              fill={i % 2 ? W.krem : W.oranye}
            />
          </g>
        ))}
        {k.ringkasanUsaha && (
          <g className={siap ? 'map' : 'map baru'}>
            <path d="M74 86h32v24H74Z" fill={W.hijau} />
            <path d="M79 92h22M79 98h14" fill="none" stroke={W.krem} strokeWidth="2.4" />
          </g>
        )}
        <path d="M0 0h122.5v5H0ZM0 37h122.5v5H0ZM0 74h122.5v5H0ZM0 110h122.5v5H0Z" fill={W.kayu} />
      </Datar>
      <path
        d={bidang([3.5, 0.05, 2.45], [5.95, 0.05, 2.45], [5.95, 0.65, 2.45], [3.5, 0.65, 2.45])}
        fill={W.kayu}
      />
    </>
  );
}

export function PapanNama({ nama }: { nama: string }) {
  const baris = pecahTeks(nama, 17);
  const ukuran = baris.length === 1 ? 23 : 17;
  return (
    <g className="papan-nama">
      <path d="M-112-158h224v54q0 6-6 6h-212q-6 0-6-6Z" fill={W.oranyeTua} />
      <rect x="-112" y="-160" width="224" height="56" rx="7" fill={W.oranye} />
      <rect x="-105" y="-153" width="210" height="42" rx="4" fill={W.krem} />
      {baris.map((b, i) => (
        <text
          key={i}
          y={(baris.length === 1 ? -124 : -135) + i * 18}
          className="tulisan tulisan-nama"
          fontSize={ukuran}
        >
          {b}
        </text>
      ))}
    </g>
  );
}

const WAJAH: Record<Ekspresi, string> = { senang, berpikir, berhasil, ragu };

export function CilinDiAtap({ ekspresi }: { ekspresi: Ekspresi }) {
  return (
    <g className="cilin-atap">
      {/* Gambar resminya tembus pandang di leher; warna badan yang sama menutup atap di baliknya. */}
      <path d="M-24-198H24V-182H-24Z" fill="#a56b33" stroke="none" />
      {(Object.keys(WAJAH) as Ekspresi[]).map((e) => (
        <image
          key={e}
          href={WAJAH[e]}
          x="-74"
          y="-298"
          width="148"
          height="148"
          className={e === ekspresi ? 'wajah wajah-aktif' : 'wajah'}
        />
      ))}
    </g>
  );
}
