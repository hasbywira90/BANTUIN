import { FolderSimpleIcon as FolderSimple } from '@phosphor-icons/react/dist/csr/FolderSimple';
import { QuestionIcon as Question } from '@phosphor-icons/react/dist/csr/Question';
import { ReceiptIcon as Receipt } from '@phosphor-icons/react/dist/csr/Receipt';
import { Eyebrow } from '../umum/Eyebrow.js';
import { AngkaHitung } from './AngkaHitung.js';
import { JudulBagian } from './JudulBagian.js';
import { KertasMelayang } from './KertasMelayang.js';
import { MockupHP } from './MockupHP.js';
import { ANGKA_MASALAH, KERTAS } from './data.js';

const POIN = [
  {
    Ikon: Question,
    judul: 'Bingung mulai dari mana',
    isi: 'Banyak yang harus dibenahi, tidak jelas yang pertama.',
  },
  {
    Ikon: Receipt,
    judul: 'Untung-rugi tidak tercatat',
    isi: 'Uang masuk dan keluar tercampur, jadi sulit tahu untungnya.',
  },
  {
    Ikon: FolderSimple,
    judul: 'Berkas belum siap',
    isi: 'Legalitas dan syarat pembiayaan terasa rumit untuk dimulai.',
  },
];

/** Masalah (design-brief 5.3). Setiap angka disertai sumber dan tahun (LAN-01). */
export function Masalah() {
  return (
    <section id="masalah" className="bagian bagian-putih" aria-labelledby="judul-masalah">
      <div className="kontainer bagian-kolom">
        <div className="tumpuk" data-muncul-daftar>
          <Eyebrow>Kenapa BANTUIN</Eyebrow>
          <JudulBagian
            id="judul-masalah"
            awal="Usaha kecil jarang kurang semangat."
            tekan="Sering kurang pembeli."
          />
          <figure className="angka-landing-blok">
            <AngkaHitung className="angka-landing" nilai={70.2} desimal={1} akhiran="%" />
            <figcaption>
              pemilik UMKM bermasalah saat memasarkan produk (DSInnovate, 2023, 1.500 responden)
            </figcaption>
          </figure>
          <ul className="poin-masalah" data-muncul-daftar>
            {POIN.map(({ Ikon, judul, isi }) => (
              <li key={judul}>
                <Ikon size={24} weight="regular" aria-hidden="true" />
                <div>
                  <h3>{judul}</h3>
                  <p className="teks-muted">{isi}</p>
                </div>
              </li>
            ))}
          </ul>
          <p>
            Masalah UMKM sering berakar dari minimnya pembeli. Karena itu BANTUIN mulai dari promosi
            dan catatan usaha.
          </p>
          <p id="sumber" className="teks-kecil teks-muted">
            Sumber:{' '}
            {ANGKA_MASALAH.map((a, i) => (
              <span key={a.angka}>
                {i > 0 && ' · '}
                {a.angka} {a.teks.toLowerCase()} ({a.sumber})
              </span>
            ))}
            . Angka-angka ini gambaran umum, bukan jaminan hasil.
          </p>
        </div>
        <div className="masalah-gambar" data-muncul="gambar">
          <MockupHP />
          {KERTAS.map((k, i) => (
            <KertasMelayang key={k} teks={k} indeks={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
