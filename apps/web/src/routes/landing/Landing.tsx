import { lazy, useRef, useState } from 'react';
import { Eyebrow } from '../../components/umum/Eyebrow.js';
import { CtaAkhir } from '../../components/landing/CtaAkhir.js';
import { FooterLanding } from '../../components/landing/FooterLanding.js';
import { Hero } from '../../components/landing/Hero.js';
import { JanjiCilin } from '../../components/landing/JanjiCilin.js';
import { JudulBagian } from '../../components/landing/JudulBagian.js';
import { KartuFitur } from '../../components/landing/KartuFitur.js';
import { KepalaLanding } from '../../components/landing/KepalaLanding.js';
import { LandingLayout } from '../../components/landing/LandingLayout.js';
import { Malas } from '../../components/landing/Malas.js';
import { Masalah } from '../../components/landing/Masalah.js';
import { NgobrolJadiHasil } from '../../components/landing/NgobrolJadiHasil.js';
import { TanyaJawab } from '../../components/landing/TanyaJawab.js';
import { PanelModul } from '../../components/landing/PanelModul.js';
import { useGulirKe } from '../../hooks/useGulirLanding.js';
import { useGerakDikurangi } from '../../hooks/useMediaQuery.js';
import { useMuncul } from '../../hooks/useMuncul.js';
import { useTataBertahap } from '../../hooks/useSetelahMuat.js';
import { AlurCara } from '../../ilustrasi/AlurCara.js';
import type { ModulId } from '../../ilustrasi/ikon-modul.js';
import '../../components/landing/landing.css';

// Bagian berat dimuat lazy supaya JavaScript awal tetap kecil (design-brief 9, ADR-015).
const JendelaDemo = lazy(() => import('../../components/landing/demo/JendelaDemo.js'));
const Panorama = lazy(() => import('../../ilustrasi/Panorama.js'));

const DESKRIPSI =
  'BANTUIN membantu UMKM mengenali masalah, memasarkan produk, mencatat untung-rugi, dan menyiapkan berkas. Cukup ngobrol dengan Cilin.';

/** Bagian tanpa state. Elemennya selalu sama, jadi berganti tab demo tidak merender semuanya ulang. */
const BAGIAN_TETAP = (
  <>
    <section id="modul" className="bagian bagian-krem" aria-labelledby="judul-modul">
      <div className="kontainer tumpuk" data-muncul-daftar>
        <Eyebrow>Empat modul</Eyebrow>
        <JudulBagian id="judul-modul" awal="Satu teman," tekan="empat bantuan." />
        <PanelModul />
      </div>
    </section>

    <Masalah />

    <AlurCara />
    <NgobrolJadiHasil />
    <JanjiCilin />
    <KartuFitur />
    <TanyaJawab />
  </>
);

/** Landing page "Lapak Cilin" di Jalan Cilin (PR-005, design-brief 5). */
export function Landing() {
  return (
    <LandingLayout>
      <IsiLanding />
    </LandingLayout>
  );
}

function IsiLanding() {
  const [tab, setTab] = useState<ModulId>('catetin');
  const gulirKe = useGulirKe();
  const kurangiGerak = useGerakDikurangi();
  const akar = useRef<HTMLDivElement>(null);
  useMuncul(akar, !kurangiGerak);
  useTataBertahap();

  const bukaDemo = (m: ModulId) => {
    setTab(m);
    gulirKe('demo');
  };

  return (
    <div className="landing" ref={akar} data-gerak={kurangiGerak ? undefined : 'aktif'}>
      <title>BANTUIN: teman cerdik untuk usaha kecilmu</title>
      <meta name="description" content={DESKRIPSI} />
      <meta property="og:title" content="BANTUIN: teman cerdik untuk usaha kecilmu" />
      <meta property="og:description" content={DESKRIPSI} />
      <meta property="og:type" content="website" />
      <meta property="og:locale" content="id_ID" />
      <a className="lewati-landing" href="#utama">
        Lewati ke konten
      </a>
      <KepalaLanding />
      <main id="utama" tabIndex={-1}>
        <Hero />

        <section id="demo" className="demo-bagian" aria-label="Coba Cilin" tabIndex={-1}>
          <div className="kontainer">
            <Malas tinggiMin="var(--tinggi-demo)" jarak="800px" className="demo-wadah">
              <JendelaDemo tab={tab} onTab={setTab} />
            </Malas>
          </div>
        </section>

        {BAGIAN_TETAP}

        <div className="penutup">
          <CtaAkhir />
          {/* Rasio panggung 1600 / 420, paling sempit 880 px. */}
          <Malas tinggiMin="max(231px, 26.25vw)" jarak="400px" className="panorama-wadah">
            <Panorama onPilihModul={bukaDemo} />
          </Malas>
        </div>
      </main>
      <FooterLanding />
    </div>
  );
}
