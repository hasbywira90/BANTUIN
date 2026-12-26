import { DownloadSimpleIcon as DownloadSimple } from '@phosphor-icons/react/dist/csr/DownloadSimple';
import { ShieldCheckIcon as ShieldCheck } from '@phosphor-icons/react/dist/csr/ShieldCheck';
import { TrashIcon as Trash } from '@phosphor-icons/react/dist/csr/Trash';
import { UploadSimpleIcon as UploadSimple } from '@phosphor-icons/react/dist/csr/UploadSimple';
import type { BerkasEkspor } from '@bantuin/shared';
import { useRef, useState, type ChangeEvent } from 'react';
import '../../components/pengaturan/pengaturan.css';
import { PasangTombol } from '../../components/pengaturan/PasangTombol.js';
import { Kartu } from '../../components/umum/Kartu.js';
import { Sheet } from '../../components/umum/Sheet.js';
import { Tombol } from '../../components/umum/Tombol.js';
import { useToast } from '../../components/umum/Toast.js';
import { gantiDenganImpor, hapusSemua, periksaImpor, unduhEkspor } from '../../db/ekspor.js';
import { tanggalPanjang } from '../../lib/format.js';
import { TEKS } from '../../lib/teks.js';
import { KepalaModul } from '../../components/umum/KepalaModul.js';
import { GearIcon as Gear } from '@phosphor-icons/react/dist/csr/Gear';

const VERSI = '0.1.0';

/** Pengaturan (DESIGN 8.9): ekspor, impor (dengan konfirmasi), hapus semua data, privasi, tentang. */
export function Pengaturan() {
  const tampilkanToast = useToast();
  const berkasRef = useRef<HTMLInputElement>(null);
  const [impor, setImpor] = useState<BerkasEkspor | null>(null);
  const [galatImpor, setGalatImpor] = useState<string | null>(null);
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false);
  const [sibuk, setSibuk] = useState(false);

  const ekspor = async () => {
    await unduhEkspor();
    tampilkanToast({ pesan: 'Cadangan diunduh. Simpan berkasnya baik-baik ya, Kak.' });
  };

  const pilihBerkas = async (e: ChangeEvent<HTMLInputElement>) => {
    const berkas = e.target.files?.[0];
    e.target.value = '';
    if (!berkas) return;
    const hasil = periksaImpor(await berkas.text());
    if (hasil.ok) {
      setGalatImpor(null);
      setImpor(hasil.berkas);
    } else {
      setGalatImpor(hasil.pesan);
    }
  };

  const terapkanImpor = async () => {
    if (!impor) return;
    setSibuk(true);
    try {
      await gantiDenganImpor(impor);
      setImpor(null);
      tampilkanToast({ pesan: 'Data dari cadangan sudah dipulihkan.' });
    } finally {
      setSibuk(false);
    }
  };

  const hapus = async () => {
    setSibuk(true);
    try {
      await hapusSemua();
      setKonfirmasiHapus(false);
      tampilkanToast({ pesan: 'Semua data di HP ini sudah dihapus.' });
    } finally {
      setSibuk(false);
    }
  };

  return (
    <div className="tumpuk">
      <KepalaModul
        ikon={<Gear size={32} weight="duotone" />}
        eyebrow="Pengaturan"
        judul="Data Kakak,"
        tekan="tetap di HP ini."
        lede="Ekspor cadangan, pulihkan data, atau hapus semuanya kapan saja."
      />

      <div className="kisi-dua">
        <Kartu className="tumpuk">
          <h2>Data saya</h2>
          <p className="teks-kecil teks-muted">
            Data hanya ada di HP ini. Ekspor cadangan secara berkala supaya tidak hilang.
          </p>
          <Tombol
            varian="garis"
            ikon={<DownloadSimple size={20} aria-hidden="true" />}
            onClick={ekspor}
          >
            Ekspor cadangan
          </Tombol>
          <Tombol
            varian="garis"
            ikon={<UploadSimple size={20} aria-hidden="true" />}
            onClick={() => berkasRef.current?.click()}
          >
            Impor cadangan
          </Tombol>
          <input
            ref={berkasRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            tabIndex={-1}
            aria-label="Pilih berkas cadangan"
            onChange={pilihBerkas}
          />
          {galatImpor && (
            <p className="galat-kolom" role="alert">
              {galatImpor}
            </p>
          )}
          <Tombol
            varian="bahaya"
            ikon={<Trash size={20} aria-hidden="true" />}
            onClick={() => setKonfirmasiHapus(true)}
          >
            Hapus semua data
          </Tombol>
        </Kartu>

        <Kartu className="tumpuk">
          <h2 className="baris">
            <ShieldCheck size={24} aria-hidden="true" /> Privasi
          </h2>
          <p>{TEKS.privasi}</p>
        </Kartu>

        <PasangTombol />

        <Kartu className="tumpuk">
          <h2>Tentang</h2>
          <p>BANTUIN versi {VERSI}.</p>
          <p className="teks-kecil teks-muted">
            Fitur AI hanya menyusun kata dan membaca kalimat. Semua angka (total, laporan, HPP)
            dihitung oleh aplikasi, dan setiap hasil AI bisa Kakak cek dulu sebelum disimpan.
          </p>
        </Kartu>
      </div>

      <Sheet
        buka={impor !== null}
        onTutup={() => setImpor(null)}
        judul="Ganti data dengan cadangan?"
        aksi={
          <>
            <Tombol varian="bahaya" lebarPenuh onClick={terapkanImpor} memuat={sibuk}>
              Ganti data
            </Tombol>
            <Tombol varian="garis" lebarPenuh onClick={() => setImpor(null)}>
              Batal
            </Tombol>
          </>
        }
      >
        {impor && (
          <div className="tumpuk">
            <p>
              Cadangan dari {tanggalPanjang(impor.exportedAt.slice(0, 10))} berisi{' '}
              {impor.data.transaksi.length} transaksi dan {impor.data.produk.length} produk.
            </p>
            <p>Data yang ada di HP ini sekarang akan diganti seluruhnya.</p>
          </div>
        )}
      </Sheet>

      <Sheet
        buka={konfirmasiHapus}
        onTutup={() => setKonfirmasiHapus(false)}
        judul="Hapus semua data?"
        aksi={
          <>
            <Tombol varian="bahaya" lebarPenuh onClick={hapus} memuat={sibuk}>
              Ya, hapus semua
            </Tombol>
            <Tombol varian="garis" lebarPenuh onClick={() => setKonfirmasiHapus(false)}>
              Batal
            </Tombol>
          </>
        }
      >
        <p>{TEKS.sebelumHapusSemua}</p>
      </Sheet>
    </div>
  );
}
