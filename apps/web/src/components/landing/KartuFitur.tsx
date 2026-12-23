import { ChatCircleDotsIcon as ChatCircleDots } from '@phosphor-icons/react/dist/csr/ChatCircleDots';
import { DeviceMobileIcon as DeviceMobile } from '@phosphor-icons/react/dist/csr/DeviceMobile';
import { NotebookIcon as Notebook } from '@phosphor-icons/react/dist/csr/Notebook';
import { WifiSlashIcon as WifiSlash } from '@phosphor-icons/react/dist/csr/WifiSlash';
import { JudulBagian } from './JudulBagian.js';
import { Eyebrow } from '../umum/Eyebrow.js';
import { FITUR } from './data.js';
import '../../ilustrasi/ilustrasi.css';

/** Ilustrasi kecil per kartu: HP line-art dengan satu isi. Dekoratif. */
function GambarFitur({ jenis }: { jenis: (typeof FITUR)[number]['gambar'] }) {
  return (
    <svg viewBox="0 0 160 112" className="gambar-fitur" aria-hidden="true" focusable="false">
      <rect x="56" y="6" width="48" height="100" rx="9" className="il-g il-p" />
      <path d="M72 12h16" className="il-g" />
      {jenis === 'chat' && (
        <>
          <rect x="62" y="28" width="30" height="14" rx="6" className="il-g il-p" />
          <rect x="68" y="48" width="30" height="14" rx="6" className="il-g il-hijau" />
          <rect x="62" y="74" width="16" height="9" rx="4.5" className="il-g il-p" />
          <rect x="82" y="74" width="16" height="9" rx="4.5" className="il-g il-p" />
        </>
      )}
      {jenis === 'bahasa' && (
        <>
          <rect x="16" y="20" width="62" height="24" rx="8" className="il-g il-p" />
          <text x="47" y="36" textAnchor="middle" className="il-teks">
            5 ribuan
          </text>
          <rect x="84" y="56" width="62" height="24" rx="8" className="il-g il-hijau" />
          <text x="115" y="72" textAnchor="middle" className="il-teks il-putih">
            Rp5.000
          </text>
        </>
      )}
      {jenis === 'luring' && (
        <>
          <path d="M70 34a14 14 0 0 1 20 0M74 40a8 8 0 0 1 12 0" className="il-g" />
          <path d="M66 28l28 24" className="il-g il-oranye-garis" />
          <rect x="66" y="62" width="28" height="30" rx="3" className="il-g il-b" />
          <path d="M72 70h16M72 76h16M72 82h10" className="il-g" />
        </>
      )}
      {jenis === 'pasang' && (
        <>
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={64 + (i % 2) * 18}
              y={26 + Math.floor(i / 2) * 18}
              width="14"
              height="14"
              rx="4"
              className="il-g il-b"
            />
          ))}
          <rect x="64" y="66" width="30" height="30" rx="8" className="il-g il-hijau" />
          <text x="79" y="86" textAnchor="middle" className="il-teks il-putih">
            B
          </text>
        </>
      )}
    </svg>
  );
}

const IKON = {
  chat: ChatCircleDots,
  bahasa: ChatCircleDots,
  luring: WifiSlash,
  pasang: DeviceMobile,
};

/** Kartu fitur "ramah untuk semua" (design-brief 5.7). */
export function KartuFitur() {
  return (
    <section id="fitur" className="bagian bagian-krem" aria-labelledby="judul-fitur">
      <div className="kontainer tumpuk" data-muncul-daftar>
        <Eyebrow>Ramah untuk semua</Eyebrow>
        <JudulBagian id="judul-fitur" awal="Dipakai sambil" tekan="melayani pembeli." />
        <ul className="kisi-fitur" data-muncul-daftar>
          {FITUR.map((f, i) => {
            const Ikon = IKON[f.gambar] ?? Notebook;
            return (
              <li key={f.judul} className={`kartu kartu-fitur kartu-fitur-${i + 1}`}>
                <div className="panel-sand">
                  <GambarFitur jenis={f.gambar} />
                </div>
                <div className="kartu-fitur-teks">
                  <h3>
                    <Ikon size={20} weight="regular" aria-hidden="true" /> {f.judul}
                  </h3>
                  <p className="teks-muted">{f.isi}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
