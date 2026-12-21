import { PaperPlaneRightIcon as PaperPlaneRight } from '@phosphor-icons/react/dist/csr/PaperPlaneRight';
import { useId, useState, type FormEvent, type KeyboardEvent } from 'react';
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
  onKirim: (teks: string) => void;
}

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
  onKirim,
}: PropsBilahInput) {
  const [teks, setTeks] = useState('');
  const id = useId();
  const sensitif = adaDataSensitif(teks);
  const bersih = teks.trim();
  const bisaKirim = bersih.length > 0 && !sensitif && !sibuk && !nonaktif;

  const kirim = (isi: string) => {
    const t = isi.trim();
    if (!t || sibuk || nonaktif || adaDataSensitif(t)) return;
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
        <button type="submit" className="tombol-kirim" disabled={!bisaKirim} aria-label="Kirim">
          <PaperPlaneRight size={22} weight="fill" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
