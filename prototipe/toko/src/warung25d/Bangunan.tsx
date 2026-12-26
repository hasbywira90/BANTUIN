/** Bagian toko yang tidak berubah: tanah, bangunan, dan lingkungannya. Digambar dari belakang ke depan. */
import { memo } from 'react';
import { WARNA as W } from '../inti/tata.js';
import { bidang, Datar, garis, Kotak, Lempeng, proyeksi, Tabung } from './iso.js';

const deret = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Genteng: baris lengkung mengikuti lereng. `u` px sepanjang bubungan, lereng 101 px. */
function Genteng({ lebar }: { lebar: number }) {
  const n = Math.round(lebar / 16);
  return (
    <g fill="none" stroke={W.hijau} strokeWidth="1.3">
      {deret(5).map((i) => (
        <path key={i} d={`M0 ${20 * (i + 1)}${`q${lebar / n / 2} 7 ${lebar / n} 0`.repeat(n)}`} />
      ))}
      <path
        opacity=".45"
        d={deret(5)
          .flatMap((i) =>
            deret(n - 1).map(
              (j) => `M${((j + (i % 2 ? 1 : 0.5)) * lebar) / n} ${20 * i + (i ? 4 : 0)}v14`,
            ),
          )
          .join('')}
      />
    </g>
  );
}

function Pot({ x, y, z = 0.15, s = 1 }: { x: number; y: number; z?: number; s?: number }) {
  const [cx, cy] = proyeksi([x, y, z + 0.42 * s]);
  return (
    <>
      <Tabung
        di={[x, y, z]}
        r={0.17 * s}
        rAtas={0.24 * s}
        h={0.42 * s}
        warna={[W.kayuTua, W.oranye]}
      />
      <g transform={`translate(${cx} ${cy}) scale(${s})`} fill={W.hijauDaun} stroke={W.hijau}>
        <path className="daun" d="M0 2C-9-10-24-14-32-8-26 2-12 8 0 2Z" />
        <path className="daun daun-b" d="M0 2C9-12 24-18 33-13 28-1 12 7 0 2Z" />
        <path className="daun daun-b" d="M0 2C-13-9-19-28-13-39-2-31 4-12 0 2Z" fill="#6aa88c" />
        <path className="daun" d="M0 2C-3-14 5-33 16-37 20-22 12-6 0 2Z" />
      </g>
    </>
  );
}

function Pohon({ x, y }: { x: number; y: number }) {
  const [cx, cy] = proyeksi([x, y, 0]);
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <path d="M-6 0C-3-30-5-50-3-84h8C5-52 4-30 8 0Z" fill={W.kayuTua} />
      <g className="tajuk">
        <path
          d="M-46-86C-60-104-48-128-28-126-26-150 8-158 20-138 42-144 58-122 46-104 58-88 44-70 26-74 14-60-12-60-20-74-34-68-46-74-46-86Z"
          fill={W.hijauDaun}
        />
        <path
          d="M-30-98C-34-112-20-120-10-114M4-128C16-134 28-126 28-116M-6-88C6-82 20-86 24-94"
          fill="none"
          stroke={W.hijau}
        />
      </g>
    </g>
  );
}

/** Tirai pita segitiga di bawah atap. */
function Umbul({ lebar }: { lebar: number }) {
  const n = Math.round(lebar / 22);
  const s = lebar / n;
  const warna = [W.oranye, W.krem, W.hijauDaun];
  return (
    <g className="umbul">
      {deret(n).map((i) => (
        <path
          key={i}
          d={`M${i * s + 3} 13h${s - 6}l${-(s - 6) / 2} 15Z`}
          fill={warna[i % warna.length]}
        />
      ))}
      <path d={`M0 13H${lebar}`} fill="none" />
    </g>
  );
}

function Awning({ lebar, n }: { lebar: number; n: number }) {
  const s = lebar / n;
  return deret(n).map((i) => (
    <path
      key={i}
      d={`M${i * s} 0h${s}v40q${-s / 2} 11 ${-s} 0Z`}
      fill={i % 2 ? W.putih : W.oranye}
    />
  ));
}

export const Bangunan = memo(function Bangunan() {
  return (
    <>
      <Lempeng
        dari={[-1.7, -1.7]}
        sampai={[7.7, 7.3]}
        z={0}
        tebal={0.34}
        r={0.9}
        warna={[W.pasir, W.batu]}
      />
      {/* Ubin trotoar di dua sisi jalan */}
      <path
        d={deret(7)
          .map((i) => garis([6.4, i, 0], [7.7, i, 0]) + garis([i, 6.2, 0], [i, 7.3, 0]))
          .join('')}
        fill="none"
        stroke={W.batu}
      />
      <Pohon x={7.1} y={-1.05} />
      <Pohon x={-1.05} y={6.4} />

      {/* Ujung bangunan */}
      <path
        d={bidang([6.4, -1.5, 0], [6.4, 0, 0], [6.4, 0, 3.4], [6.4, -1.5, 4.3])}
        fill={W.kremTua}
      />
      <path
        d={bidang([-1.5, 6.2, 0], [0, 6.2, 0], [0, 6.2, 3.4], [-1.5, 6.2, 4.3])}
        fill={W.krem}
      />
      <Datar arah="kiri" di={[6.4, 0, 2.7]}>
        <rect x="22" y="0" width="32" height="42" rx="2" fill={W.kaca} />
        <path d="M38 0v42M22 21h32" fill="none" />
      </Datar>

      {/* Dinding kanan: jendela dan pita */}
      <Datar arah="kanan" di={[0, 0, 3.5]}>
        <path d="M0 0H320V167H0Z" fill={W.putih} />
        <path d="M0 122H320V167H0Z" fill={W.hijauMuda} />
        <path
          d={`M0 122H320${deret(15)
            .map((i) => `M${(i + 1) * 20} 122v45`)
            .join('')}`}
          fill="none"
          stroke={W.hijauDaun}
          strokeWidth="1"
        />
        <rect x="30" y="56" width="100" height="60" rx="3" fill={W.hijau} />
        <path d="M37 63h40v46H37ZM83 63h40v46H83Z" fill={W.kaca} />
        <path d="M43 92 60 63M52 100 73 65M90 95l18-31" fill="none" stroke={W.putih} />
        <path d="M26 116h108v7H26Z" fill={W.kayu} />
      </Datar>
      {/* Dinding kiri: pintu */}
      <Datar arah="kiri" di={[0, 6.2, 3.5]}>
        <path d="M0 0H310V167H0Z" fill={W.pasir} />
        <path d="M0 122H310V167H0Z" fill="#d3e5dd" />
        <path
          d={`M0 122H310${deret(15)
            .map((i) => `M${(i + 1) * 20} 122v45`)
            .join('')}`}
          fill="none"
          stroke={W.hijauDaun}
          strokeWidth="1"
        />
        <rect x="42" y="56" width="70" height="111" rx="3" fill={W.kayuTengah} />
        <rect x="49" y="63" width="56" height="104" fill={W.hijau} />
        <path d="M56 71h42v36H56Z" fill={W.kaca} />
        <path d="M56 115h42v44H56ZM77 71v36" fill="none" stroke={W.hijauDaun} />
        <circle cx="98" cy="112" r="3" fill={W.oranye} />
      </Datar>

      {/* Lantai teras */}
      <path
        d={bidang([0, 6.2, 0], [6.4, 6.2, 0], [6.4, 6.2, 0.15], [0, 6.2, 0.15])}
        fill={W.batu}
      />
      <path
        d={bidang([6.4, 0, 0], [6.4, 6.2, 0], [6.4, 6.2, 0.15], [6.4, 0, 0.15])}
        fill="#c8bfae"
      />
      <Datar arah="lantai" di={[0, 0, 0.15]}>
        <path d="M0 0H320V310H0Z" fill={W.krem} />
        <path
          stroke="none"
          fill={W.kremTua}
          d={deret(8)
            .flatMap((i) =>
              deret(8)
                .filter((j) => (i + j) % 2)
                .map((j) => `M${i * 40} ${j * 38.75}h40v38.75h-40Z`),
            )
            .join('')}
        />
        <path d="M0 0H320V310H0Z" fill="none" />
        <rect x="8" y="196" width="34" height="72" rx="3" fill={W.oranye} />
        <path d="M14 202v60M36 202v60" fill="none" stroke={W.krem} strokeWidth="2" />
      </Datar>

      {/* Bayangan benda di lantai, cahaya dari kiri depan */}
      <path
        d={[
          [1.9, 2.4, 2.7, 0.95],
          [0.5, 4.85, 3.2, 0.9],
          [3.5, 0.05, 2.45, 0.6],
        ]
          .map(([x, y, w, d]) =>
            bidang(
              [x!, y! + d!, 0.15],
              [x! + w!, y! + d!, 0.15],
              [x! + w! + 0.42, y! + d! - 0.3, 0.15],
              [x! + w! + 0.42, y! - 0.3, 0.15],
              [x! + 0.42, y! - 0.3, 0.15],
            ),
          )
          .join('')}
        fill={W.tinta}
        opacity=".09"
        stroke="none"
      />

      <Datar arah="kanan" di={[0, 0.02, 3.5]}>
        <Umbul lebar={320} />
      </Datar>
      <Datar arah="kiri" di={[0.02, 6.2, 3.5]}>
        <Umbul lebar={310} />
      </Datar>
      {/* Kanopi pintu */}
      <g transform={`matrix(.866 -.5 .62 .72 ${proyeksi([0, 5.55, 2.8]).join(' ')})`}>
        <Awning lebar={92} n={6} />
      </g>

      {/* Atap: dua lereng bertemu di sudut */}
      <g transform={`matrix(.866 .5 -.75 .928 ${proyeksi([-1.5, -1.5, 4.4]).join(' ')})`}>
        <path d="M0 0H404V101H87Z" fill={W.hijauDaun} />
        <g clipPath="url(#lereng-kanan)">
          <Genteng lebar={404} />
        </g>
        <path d="M87 101H404" fill="none" strokeWidth="3" />
      </g>
      <g transform={`matrix(.866 -.5 .75 .928 ${proyeksi([-1.5, 6.4, 4.4]).join(' ')})`}>
        <path d="M0 0H395L308 101H0Z" fill="#437f66" />
        <g clipPath="url(#lereng-kiri)">
          <Genteng lebar={395} />
        </g>
        <path d="M0 101H308" fill="none" strokeWidth="3" />
      </g>
      <path
        d={`${garis([6.6, -1.5, 4.4], [-1.5, -1.5, 4.4])}L${proyeksi([-1.5, 6.4, 4.4]).join(' ')}`}
        fill="none"
        stroke={W.hijau}
        strokeWidth="6"
      />
      <clipPath id="lereng-kanan">
        <path d="M0 0H404V101H87Z" />
      </clipPath>
      <clipPath id="lereng-kiri">
        <path d="M0 0H395L308 101H0Z" />
      </clipPath>

      <Pot x={6.02} y={0.42} s={1.15} />
      <Pot x={0.4} y={3.72} />
    </>
  );
});

/** Gerobak es teh Bu Rina dari landing, diparkir di samping toko. */
function Gerobak() {
  const roda = (x: number) => (
    <Datar arah="kanan" di={[x, 7.02, 0.3]}>
      <circle r="13" fill={W.kremTua} strokeWidth="3" />
      <path d="M-12 0H12M0-12V12" />
      <circle r="3" fill={W.oranye} />
    </Datar>
  );
  return (
    <>
      <Kotak
        di={[-1.35, 6.45, 0.32]}
        ukuran={[1.35, 0.56, 0.5]}
        warna={[W.krem, '#fdebd3', W.kayuTengah]}
      />
      {roda(-1.05)}
      {roda(-0.3)}
      <path
        d={
          garis([-1.3, 7, 0.82], [-1.3, 7, 1.6]) +
          garis([-0.05, 7, 0.82], [-0.05, 7, 1.6]) +
          garis([-0.05, 6.5, 0.82], [-0.05, 6.5, 1.6])
        }
        fill="none"
        strokeWidth="3"
      />
      <Tabung di={[-0.9, 6.75, 0.82]} r={0.13} h={0.32} warna={[W.oranye, W.kaca]} />
      <Tabung di={[-0.45, 6.75, 0.82]} r={0.09} rAtas={0.12} h={0.28} warna={[W.krem, W.oranye]} />
      <g transform={`matrix(.866 .5 -.62 .72 ${proyeksi([-1.5, 6.3, 1.86]).join(' ')})`}>
        <Awning lebar={82} n={6} />
      </g>
    </>
  );
}

/** Penghuni teras di depan: meja kecil, bangku, dan kucing oranye tetangga. */
export const Depan = memo(function Depan() {
  const [kx, ky] = proyeksi([5.45, 5.1, 0.15]);
  return (
    <>
      <Tabung di={[5.5, 3.1, 0.15]} r={0.26} rAtas={0.32} h={0.55} warna={[W.oranye, '#d9751a']} />
      <g transform={`translate(${kx} ${ky})`} fill={W.oranye}>
        <ellipse cy="4" rx="38" ry="13" fill={W.hijauMuda} />
        <path
          className="ekor"
          d="M22 0c14 2 20-6 16-14-2-4-8-3-7 1 2 6-4 8-11 5Z"
          strokeWidth="1.6"
        />
        <path d="M-26 2C-28-18-6-24 8-20 24-16 30-4 26 3 14 9-14 9-26 2Z" />
        <path
          d="M-6-20c2 5 1 8 0 11M4-21c2 5 2 9 1 12M14-17c1 4 1 7 0 10"
          fill="none"
          stroke={W.oranyeTua}
        />
        <path d="M-30 1C-38-8-34-19-27-20l2-7 6 5c4-1 6 0 8 1l6-3v8c4 8-2 17-12 18-6 0-10-1-13-2Z" />
        <path d="M-27-8q3 3 6 0M-16-7q3 3 6 0M-20-3l2 1 1-1" fill="none" stroke={W.tinta} />
      </g>
      <Pot x={4.35} y={5.95} s={0.95} />
      <Gerobak />
    </>
  );
});
