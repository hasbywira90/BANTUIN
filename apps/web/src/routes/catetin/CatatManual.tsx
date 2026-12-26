import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { FormTransaksi } from '../../components/catetin/FormTransaksi.js';
import { drafKosong, drafValid, keTransaksi } from '../../components/catetin/draf.js';
import { Kartu } from '../../components/umum/Kartu.js';
import { Tombol } from '../../components/umum/Tombol.js';
import { useToast } from '../../components/umum/Toast.js';
import { db } from '../../db/db.js';
import { TEKS } from '../../lib/teks.js';
import { hariIni } from '../../lib/waktu.js';

/** Pencatatan manual tanpa AI; tetap jalan tanpa internet (CAT-05). */
export function CatatManual() {
  const [draf, setDraf] = useState(() => drafKosong(hariIni()));
  const [tampilGalat, setTampilGalat] = useState(false);
  const tampilkanToast = useToast();

  const simpan = async (e: FormEvent) => {
    e.preventDefault();
    if (!drafValid(draf)) {
      setTampilGalat(true);
      return;
    }
    await db.transaksi.add(keTransaksi(draf, 'manual'));
    tampilkanToast({ pesan: TEKS.berhasilSimpan });
    setDraf({ ...drafKosong(draf.tanggal), tipe: draf.tipe, kategori: draf.kategori });
    setTampilGalat(false);
  };

  return (
    <form className="tumpuk kolom-baca" onSubmit={simpan} noValidate>
      <h2>Catat manual</h2>
      <Kartu>
        <FormTransaksi draf={draf} onUbah={setDraf} tampilGalat={tampilGalat} tampilTanggal />
      </Kartu>
      <Tombol type="submit" lebarPenuh>
        Simpan
      </Tombol>
      <Link className="tautan-panah" to="/app/catetin/riwayat">
        Lihat riwayat
      </Link>
    </form>
  );
}
