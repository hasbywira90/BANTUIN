import { useState } from 'react';
import { TEKS } from '../../../lib/teks.js';
import { GelembungChat } from '../../cilin/GelembungChat.js';
import { Chip } from '../../umum/Chip.js';
import { DOKUMEN_CONTOH, TUJUAN_DEMO, hitungKesiapan } from './data.js';
import { KerangkaTab } from './KerangkaTab.js';

/** Tab Siapin: pilih tujuan → centang dokumen contoh → persentase kesiapan dari `persenKesiapan`. */
export function TabSiapin() {
  const [tujuan, setTujuan] = useState<string | null>(null);
  const [siap, setSiap] = useState<ReadonlySet<string>>(new Set());
  const info = tujuan ? TUJUAN_DEMO.find((t) => t.id === tujuan) : undefined;
  const k = tujuan ? hitungKesiapan(tujuan, siap) : null;

  const ubah = (id: string) =>
    setSiap((s) => {
      const n = new Set(s);
      if (!n.delete(id)) n.add(id);
      return n;
    });

  return (
    <KerangkaTab
      chat={
        <>
          <GelembungChat peran="cilin">Mau menyiapkan berkas untuk apa, Kak?</GelembungChat>
          {info && tujuan && (
            <>
              <GelembungChat peran="pengguna">{info.nama}</GelembungChat>
              <GelembungChat peran="cilin" ekspresi="senang">
                Centang dokumen yang sudah siap ya.
              </GelembungChat>
              <fieldset className="kartu demo-dokumen">
                <legend className="label">Dokumen contoh untuk {info.nama}</legend>
                {DOKUMEN_CONTOH(tujuan).map((d) => (
                  <label key={d.id} className="centang">
                    <input type="checkbox" checked={siap.has(d.id)} onChange={() => ubah(d.id)} />
                    {d.nama}
                  </label>
                ))}
                <p className="teks-kecil teks-muted">
                  Contoh saja, bukan persyaratan resmi. Daftar asli di aplikasi bersumber dari situs
                  resmi.
                </p>
              </fieldset>
            </>
          )}
        </>
      }
      chip={TUJUAN_DEMO.map((t) => (
        <Chip key={t.id} aktif={t.id === tujuan} onClick={() => setTujuan(t.id)}>
          {t.nama}
        </Chip>
      ))}
      hasil={
        <div className="tumpuk">
          <p className="label-mono">KESIAPAN BERKAS</p>
          {k ? (
            <>
              <p className="angka-landing demo-persen" data-testid="demo-persen">
                {k.persen}%
              </p>
              <div
                className="demo-bar"
                role="progressbar"
                aria-label="Kesiapan berkas"
                aria-valuenow={k.persen}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <span style={{ width: `${k.persen}%` }} />
              </div>
              <p className="teks-muted">
                {k.siap} dari {k.total} dokumen siap
              </p>
            </>
          ) : (
            <p className="teks-muted">Pilih tujuan untuk melihat kesiapan berkasmu.</p>
          )}
          <p className="peringatan-siapin teks-kecil">{TEKS.peringatanSiapin}</p>
        </div>
      }
    />
  );
}
