import { BookOpenIcon as BookOpen } from '@phosphor-icons/react/dist/csr/BookOpen';
import { ChatTextIcon as ChatText } from '@phosphor-icons/react/dist/csr/ChatText';
import { CopyIcon as Copy } from '@phosphor-icons/react/dist/csr/Copy';
import { FilmSlateIcon as FilmSlate } from '@phosphor-icons/react/dist/csr/FilmSlate';
import { LightbulbIcon as Lightbulb } from '@phosphor-icons/react/dist/csr/Lightbulb';
import { PencilSimpleIcon as PencilSimple } from '@phosphor-icons/react/dist/csr/PencilSimple';
import { QuestionIcon as Question } from '@phosphor-icons/react/dist/csr/Question';
import { TagIcon as Tag } from '@phosphor-icons/react/dist/csr/Tag';
import type { Icon } from '@phosphor-icons/react';
import type { JenisHariKalender, JenisKonten } from '@bantuin/shared';
import { useId, useState, type ReactNode } from 'react';
import { salinTeks } from '../../lib/salin.js';
import { TEKS } from '../../lib/teks.js';
import { DaftarTab, idPanelTab, idTab } from '../umum/DaftarTab.js';
import { Kartu } from '../umum/Kartu.js';
import { Tombol } from '../umum/Tombol.js';
import { useToast } from '../umum/Toast.js';
import {
  JENIS_KONTEN,
  JUDUL_JENIS_KONTEN,
  LABEL_GAYA_CAPTION,
  LABEL_HARI_KALENDER,
  teksKalender,
  type KontenLengkap,
} from './konten.js';

const IKON_HARI: Record<JenisHariKalender, Icon> = {
  edukasi: Lightbulb,
  cerita: BookOpen,
  promo: Tag,
  testimoni: ChatText,
  di_balik_layar: FilmSlate,
  interaksi: Question,
};

/** Hasil Ramein bertab (DESIGN 8.6). Semua teks dirender sebagai teks dan bisa diedit. */
export function HasilKonten({
  konten,
  memuat,
  onUbah,
}: {
  konten: KontenLengkap;
  memuat?: boolean;
  onUbah?: (k: KontenLengkap) => void;
}) {
  const [tab, setTab] = useState<JenisKonten>('deskripsi');
  const idDasar = useId();
  const pilihan = JENIS_KONTEN.map((j) => ({ nilai: j, judul: JUDUL_JENIS_KONTEN[j] }));

  return (
    <div className="tumpuk">
      <DaftarTab
        label="Jenis konten"
        idDasar={idDasar}
        pilihan={pilihan}
        aktif={tab}
        onPilih={setTab}
      />
      <div
        key={tab}
        role="tabpanel"
        aria-busy={memuat || undefined}
        inert={memuat}
        id={idPanelTab(idDasar, tab)}
        aria-labelledby={idTab(idDasar, tab)}
        className="tumpuk langkah-baru"
      >
        {tab === 'deskripsi' && (
          <BlokTeks
            judul="Deskripsi produk"
            teks={konten.deskripsi}
            onUbah={onUbah && ((deskripsi) => onUbah({ ...konten, deskripsi }))}
          />
        )}
        {tab === 'caption' &&
          konten.caption.map((c, i) => (
            <BlokTeks
              key={c.gaya}
              judul={LABEL_GAYA_CAPTION[c.gaya]}
              teks={c.teks}
              onUbah={
                onUbah &&
                ((teks) =>
                  onUbah({
                    ...konten,
                    caption: konten.caption.map((x, j) => (j === i ? { ...x, teks } : x)),
                  }))
              }
            />
          ))}
        {tab === 'wa' && (
          <BlokTeks
            judul="Teks promo WhatsApp"
            teks={konten.wa}
            onUbah={onUbah && ((wa) => onUbah({ ...konten, wa }))}
          />
        )}
        {tab === 'kalender' && (
          <>
            <SalinSemua teks={teksKalender(konten.kalender)} label="Salin semua kalender" />
            <ol className="kalender-konten">
              {konten.kalender.map((h, i) => {
                const Ikon = IKON_HARI[h.jenis];
                return (
                  <li key={h.hari}>
                    <BlokTeks
                      judul={`Hari ${h.hari}`}
                      keterangan={
                        <span className="jenis-hari">
                          <Ikon size={18} aria-hidden="true" />
                          {LABEL_HARI_KALENDER[h.jenis]}: {h.ide}
                        </span>
                      }
                      teks={h.pembuka}
                      onUbah={
                        onUbah &&
                        ((pembuka) =>
                          onUbah({
                            ...konten,
                            kalender: konten.kalender.map((x, j) =>
                              j === i ? { ...x, pembuka } : x,
                            ),
                          }))
                      }
                    />
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </div>
    </div>
  );
}

function SalinSemua({ teks, label }: { teks: string; label: string }) {
  const tampilkanToast = useToast();
  return (
    <Tombol
      varian="garis"
      ukuran="sm"
      ikon={<Copy size={18} aria-hidden="true" />}
      onClick={async () =>
        tampilkanToast({ pesan: (await salinTeks(teks)) ? 'Tersalin.' : TEKS.gagalSalin })
      }
    >
      {label}
    </Tombol>
  );
}

function BlokTeks({
  judul,
  keterangan,
  teks,
  onUbah,
}: {
  judul: string;
  keterangan?: ReactNode;
  teks: string;
  onUbah?: (teks: string) => void;
}) {
  const [edit, setEdit] = useState(false);
  const [tersalin, setTersalin] = useState<string | null>(null);
  const tampilkanToast = useToast();
  const id = useId();

  const salin = async () => {
    const berhasil = await salinTeks(teks);
    setTersalin(berhasil ? teks : null);
    tampilkanToast({ pesan: berhasil ? 'Tersalin.' : TEKS.gagalSalin });
  };

  return (
    <Kartu className="tumpuk blok-teks">
      <h3 id={`${id}-judul`}>{judul}</h3>
      {keterangan && <p className="teks-kecil">{keterangan}</p>}
      {edit && onUbah ? (
        <textarea
          autoFocus
          aria-labelledby={`${id}-judul`}
          rows={5}
          value={teks}
          onChange={(e) => onUbah(e.target.value)}
        />
      ) : (
        <p className="teks-konten">{teks}</p>
      )}
      <div className="baris">
        <Tombol
          varian="garis"
          ukuran="sm"
          ikon={<Copy size={18} aria-hidden="true" />}
          onClick={salin}
          aria-label={`${tersalin === teks ? 'Tersalin' : 'Salin'} ${judul.toLowerCase()}`}
        >
          {tersalin === teks ? 'Tersalin' : 'Salin'}
        </Tombol>
        {onUbah && (
          <Tombol
            varian="teks"
            ukuran="sm"
            ikon={<PencilSimple size={18} aria-hidden="true" />}
            onClick={() => setEdit((e) => !e)}
            aria-label={`${edit ? 'Selesai edit' : 'Edit'} ${judul.toLowerCase()}`}
          >
            {edit ? 'Selesai' : 'Edit'}
          </Tombol>
        )}
      </div>
    </Kartu>
  );
}
