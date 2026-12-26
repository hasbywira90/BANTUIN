import { useEffect, useRef, useState } from 'react';
import { salinTeks } from '../../../lib/salin.js';
import { TEKS } from '../../../lib/teks.js';
import { GelembungChat } from '../../cilin/GelembungChat.js';
import { Chip } from '../../umum/Chip.js';
import { PenandaAI } from '../../umum/PenandaAI.js';
import { useToast } from '../../umum/Toast.js';
import { Tombol } from '../../umum/Tombol.js';
import { PRODUK_DEMO } from './data.js';
import { KerangkaTab } from './KerangkaTab.js';

const LABEL_GAYA: Record<string, string> = {
  santai: 'Santai',
  promo: 'Promo',
  bercerita: 'Bercerita',
};

/** Tab Ramein: pilih produk contoh → 3 caption dari fixture, tombol Salin, penanda AI. */
export function TabRamein() {
  const [dipilih, setDipilih] = useState<string | null>(null);
  const [tersalin, setTersalin] = useState<number | null>(null);
  const tampilkanToast = useToast();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const produk = PRODUK_DEMO.find((p) => p.id === dipilih);

  const salin = async (teks: string, i: number) => {
    if (!(await salinTeks(teks))) return tampilkanToast({ pesan: TEKS.gagalSalin });
    setTersalin(i);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setTersalin(null), 1500);
  };

  return (
    <KerangkaTab
      chat={
        <>
          <GelembungChat peran="cilin">Produk apa yang mau dipromosikan, Kak?</GelembungChat>
          {produk && (
            <>
              <GelembungChat peran="pengguna">{produk.nama}</GelembungChat>
              <GelembungChat peran="cilin" ekspresi="berhasil">
                Siap, ini tiga pilihan caption.
              </GelembungChat>
            </>
          )}
        </>
      }
      chip={PRODUK_DEMO.map((p) => (
        <Chip
          key={p.id}
          aktif={p.id === dipilih}
          onClick={() => {
            setDipilih(p.id);
            setTersalin(null);
          }}
        >
          {p.nama}
        </Chip>
      ))}
      hasil={
        <div className="tumpuk">
          <p className="label-mono">CAPTION</p>
          {produk ? (
            <ul className="tumpuk">
              {produk.caption.map((c, i) => (
                <li key={c.gaya} className="kartu tumpuk-rapat">
                  <span className="label">{LABEL_GAYA[c.gaya] ?? c.gaya}</span>
                  <p>{c.teks}</p>
                  <Tombol ukuran="sm" varian="garis" onClick={() => salin(c.teks, i)}>
                    {tersalin === i ? 'Tersalin' : 'Salin'}
                  </Tombol>
                </li>
              ))}
            </ul>
          ) : (
            <p className="teks-muted">Pilih produk contoh untuk melihat caption.</p>
          )}
          <PenandaAI demo />
        </div>
      }
    />
  );
}
