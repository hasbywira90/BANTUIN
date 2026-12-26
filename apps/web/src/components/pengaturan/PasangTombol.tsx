import { CopyIcon as Copy } from '@phosphor-icons/react/dist/csr/Copy';
import { useState } from 'react';
import { salinTeks } from '../../lib/salin.js';
import { Kartu } from '../umum/Kartu.js';
import { Sheet } from '../umum/Sheet.js';
import { Tombol } from '../umum/Tombol.js';
import { useToast } from '../umum/Toast.js';
import { TANDA_SEMBUNYI, TANDA_TAMPIL, kodeTombol } from './kode-tombol.js';

/** Kartu Pengaturan: tombol "Kelola usaha" untuk dipasang di landing page usaha (UMU-12). */
export function PasangTombol() {
  const tampilkanToast = useToast();
  const [buka, setBuka] = useState(false);
  const kode = kodeTombol(window.location.origin);

  const salin = async () =>
    tampilkanToast({
      pesan: (await salinTeks(kode)) ? 'Kode tersalin.' : 'Gagal menyalin, Kak.',
    });

  return (
    <Kartu className="tumpuk">
      <h2>Pasang di landing page</h2>
      <p>
        Punya landing page usaha? Pasang tombol <strong>Kelola usaha</strong> di menunya, supaya
        Kakak bisa buka BANTUIN dari sana.
      </p>
      <p className="teks-kecil teks-muted">
        Tombolnya hanya muncul di HP Kakak. Catatan usaha tidak ikut ke landing page.
      </p>
      <Tombol varian="garis" onClick={() => setBuka(true)}>
        Lihat cara pasang
      </Tombol>

      <Sheet
        buka={buka}
        onTutup={() => setBuka(false)}
        judul="Pasang tombol Kelola usaha"
        aksi={
          <Tombol lebarPenuh ikon={<Copy size={20} aria-hidden="true" />} onClick={salin}>
            Salin kode
          </Tombol>
        }
      >
        <div className="tumpuk">
          <ol className="langkah-pasang">
            <li>Salin satu baris kode di bawah, lalu kirim ke pembuat landing page Kakak.</li>
            <li>
              Minta kodenya ditempel sekali sebelum <code>{'</body>'}</code>. Tombolnya masuk ke
              menu atas sendiri.
            </li>
            <li>
              Di HP Kakak, buka alamat landing page ditambah <code>{TANDA_TAMPIL}</code> di
              belakangnya. Contoh: <code>tokokakak.com/{TANDA_TAMPIL}</code>
            </li>
          </ol>
          <pre className="kode-pasang" tabIndex={0} aria-label="Kode tombol">
            {kode}
          </pre>
          <p className="teks-kecil teks-muted">
            Buka landing page di browser yang sama dengan yang Kakak pakai untuk BANTUIN. Kalau
            tombolnya hilang, ulangi langkah 3. Untuk menyembunyikannya lagi, pakai{' '}
            <code>{TANDA_SEMBUNYI}</code>.
          </p>
        </div>
      </Sheet>
    </Kartu>
  );
}
