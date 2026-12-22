import { lazy, Suspense, useRef, useState } from 'react';
import { Eyebrow } from '../../components/landing/Eyebrow.js';
import { CtaAkhir } from '../../components/landing/CtaAkhir.js';
import { FooterLanding } from '../../components/landing/FooterLanding.js';
import { Hero } from '../../components/landing/Hero.js';
import { JanjiCilin } from '../../components/landing/JanjiCilin.js';
import { JudulBagian } from '../../components/landing/JudulBagian.js';
import { KartuFitur } from '../../components/landing/KartuFitur.js';
import { KepalaLanding } from '../../components/landing/KepalaLanding.js';
import { LandingLayout } from '../../components/landing/LandingLayout.js';
import { Malas, useSetelahMuat } from '../../components/landing/Malas.js';
import { Masalah } from '../../components/landing/Masalah.js';
import { NgobrolJadiHasil } from '../../components/landing/NgobrolJadiHasil.js';
import { TanyaJawab } from '../../components/landing/TanyaJawab.js';
import { UbinModul } from '../../components/landing/UbinModul.js';
import { MODUL } from '../../components/landing/data.js';
import { useGulirKe } from '../../hooks/useGulirLanding.js';
import { useGerakDikurangi } from '../../hooks/useMediaQuery.js';
import { useMuncul } from '../../hooks/useMuncul.js';
import type { ModulId } from '../../ilustrasi/ikon-modul.js';
import '../../components/landing/landing.css';

// Bagian berat dimuat lazy supaya JavaScript awal tetap kecil (design-brief 9, ADR-015).
const JendelaDemo = lazy(() => import('../../components/landing/demo/JendelaDemo.js'));
const AlurCara = lazy(() => import('../../ilustrasi/AlurCara.js'));
const Panorama = lazy(() => import('../../ilustrasi/Panorama.js'));
const LatarJalan = lazy(() =>
  import('../../ilustrasi/JalanCilin.js').then((m) => ({
    default: () => <m.JalanCilin varian="latar" />,
  })),
);

const DESKRIPSI =
  'BANTUIN membantu UMKM mengenali masalah, memasarkan produk, mencatat untung-rugi, dan menyiapkan berkas. Cukup ngobrol dengan Cilin.';

/** Landing page "Jalan Cilin" (PR-005, design-brief 5). */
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
  const latarSiap = useSetelahMuat();
  const kurangiGerak = useGerakDikurangi();
  const akar = useRef<HTMLDivElement>(null);
  useMuncul(akar, !kurangiGerak);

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
        <Hero
          latar={
            latarSiap ? (
              <Suspense fallback={null}>
                <LatarJalan />
              </Suspense>
            ) : null
          }
        />

        <section id="demo" className="demo-bagian" aria-label="Coba Cilin">
          <div className="kontainer">
            <Malas tinggiMin="640px" jarak="800px" className="demo-wadah">
              <JendelaDemo tab={tab} onTab={setTab} />
            </Malas>
          </div>
        </section>

        <section id="modul" className="bagian bagian-krem" aria-labelledby="judul-modul">
          <div className="kontainer tumpuk" data-muncul-daftar>
            <Eyebrow>Empat modul</Eyebrow>
            <JudulBagian id="judul-modul" awal="Satu teman," tekan="empat bantuan." />
            <div className="kisi-modul" data-muncul-daftar>
              {MODUL.map((m) => (
                <UbinModul key={m.id} modul={m} />
              ))}
            </div>
          </div>
        </section>

        <Masalah />

        <Malas id="cara-kerja" tinggiMin="clamp(420px, 60vw, 520px)">
          <AlurCara />
        </Malas>

        <NgobrolJadiHasil />
        <JanjiCilin />
        <KartuFitur />
        <TanyaJawab />

        <div className="penutup">
          <CtaAkhir />
          <Malas tinggiMin="clamp(280px, 40vw, 420px)" jarak="400px" className="panorama-wadah">
            <Panorama onPilihModul={bukaDemo} />
          </Malas>
        </div>
      </main>
      <FooterLanding />
    </div>
  );
}
