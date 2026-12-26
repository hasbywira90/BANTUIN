import { MicrophoneIcon as Microphone } from '@phosphor-icons/react/dist/csr/Microphone';
import { PaperPlaneRightIcon as PaperPlaneRight } from '@phosphor-icons/react/dist/csr/PaperPlaneRight';
import { StopIcon as Stop } from '@phosphor-icons/react/dist/csr/Stop';
import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { usePengenalSuara } from '../../hooks/usePengenalSuara.js';
import { PESAN_SENSITIF, adaDataSensitif } from '../../lib/sensitif.js';
import { Chip } from '../umum/Chip.js';

export interface PropsBilahInput {
  label: string;
  placeholder?: string;
  contoh?: readonly string[];
  /** Chip jawaban cepat (mis. untuk pertanyaan balik); menggantikan contoh bila ada. */
  jawabanCepat?: readonly string[];
  maks?: number;
  sibuk?: boolean;
  nonaktif?: boolean;
  /** Tampilkan tombol mikrofon bila browser mendukung pengenal suara (CAT-13). */
  suara?: boolean;
  onKirim: (teks: string) => void;
}

export const CATATAN_SUARA = 'Mendengarkan… Suara diolah layanan pengenal suara bawaan browser.';

/**
 * Bilah input chat: chip contoh yang dapat digulir, kolom 1 sampai 4 baris, tombol kirim 44 px.
 * Teks berpola data sensitif ditahan sebelum dikirim (SDD 11).
 */
export function BilahInputChat({
  label,
  placeholder,
  contoh = [],
  jawabanCepat,
  maks = 600,
  sibuk = false,
  nonaktif = false,
  suara = false,
  onKirim,
}: PropsBilahInput) {
  const [teks, setTeks] = useState('');
  const id = useId();
  /** Teks yang sudah diketik sebelum mulai bicara; ucapan ditambahkan di belakangnya. */
  const teksAwal = useRef('');
  const pengenal = usePengenalSuara({
    onTeks: (ucapan) => setTeks(`${teksAwal.current} ${ucapan}`.trim().slice(0, maks)),
  });
  const mendengar = pengenal.status === 'mendengar';
  const tampilMik = suara && pengenal.didukung;
  const ubahMik = () => {
    if (mendengar) return pengenal.berhenti();
    teksAwal.current = teks.trim();
    pengenal.mulai();
  };
  const sensitif = adaDataSensitif(teks);
  const bersih = teks.trim();
  const bisaKirim = bersih.length > 0 && !sensitif && !sibuk && !nonaktif;

  const kirim = (isi: string) => {
    const t = isi.trim();
    if (!t || sibuk || nonaktif || adaDataSensitif(t)) return;
    if (mendengar) pengenal.berhenti();
    onKirim(t);
    setTeks('');
  };

  const saatSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (bisaKirim) kirim(teks);
  };

  const saatTombol = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (bisaKirim) kirim(teks);
    }
  };

  const chip = jawabanCepat ?? contoh;

  return (
    <form className="bilah-input" onSubmit={saatSubmit}>
      {chip.length > 0 && (
        <div
          className="bilah-chip"
          role="group"
          aria-label={jawabanCepat ? 'Jawaban cepat' : 'Contoh kalimat'}
        >
          {chip.map((c) => (
            <Chip
              key={c}
              disabled={sibuk || nonaktif}
              onClick={() => (jawabanCepat ? kirim(c) : setTeks(c))}
            >
              {c}
            </Chip>
          ))}
        </div>
      )}
      {tampilMik && (mendengar || pengenal.galat) && (
        <p className="teks-kecil teks-muted status-suara" role="status">
          {mendengar ? CATATAN_SUARA : pengenal.galat}
        </p>
      )}
      {sensitif && (
        <p className="galat-kolom" role="alert" id={`${id}-sensitif`}>
          {PESAN_SENSITIF}
        </p>
      )}
      <div className="bilah-baris">
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        <textarea
          id={id}
          rows={1}
          maxLength={maks}
          value={teks}
          placeholder={placeholder}
          onChange={(e) => setTeks(e.target.value)}
          onKeyDown={saatTombol}
          disabled={nonaktif}
          aria-invalid={sensitif || undefined}
          aria-describedby={sensitif ? `${id}-sensitif` : undefined}
        />
        {tampilMik && (
          <button
            type="button"
            className="tombol-mik"
            aria-label={mendengar ? 'Berhenti mendengarkan' : 'Bicara'}
            aria-pressed={mendengar}
            disabled={nonaktif || sibuk}
            onClick={ubahMik}
          >
            {mendengar ? (
              <Stop size={22} weight="fill" aria-hidden="true" />
            ) : (
              <Microphone size={22} weight="bold" aria-hidden="true" />
            )}
          </button>
        )}
        <button type="submit" className="tombol-kirim" disabled={!bisaKirim} aria-label="Kirim">
          <PaperPlaneRight size={22} weight="fill" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
