import { aksiTerdeteksi } from '@bantuin/shared';
import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useMemo, useState } from 'react';
import { db } from '@web/db/db.js';
import { ambilProfil, cekinTerakhir } from '@web/db/profil.js';
import { kumpulkanFakta } from '@web/hooks/useKemajuan.js';
import { adaJejak } from '@web/lib/jejak.js';
import { hariIni } from '@web/lib/waktu.js';
import { dataContoh, LANGKAH_CONTOH, type LangkahContoh } from './contoh.js';
import {
  bandingkan,
  kabarBerikut,
  susunKeadaan,
  type DataUsaha,
  type ObjekId,
  type Peristiwa,
} from './keadaan.js';

export type Sumber = 'contoh' | 'perangkat';

/** Hanya membaca. Prototype tidak pernah menulis ke data aplikasi. */
async function bacaPerangkat(): Promise<DataUsaha> {
  const [profil, cekin, transaksi, produk, konten, checklist] = await Promise.all([
    ambilProfil(),
    cekinTerakhir(),
    db.transaksi.toArray(),
    db.produk.toArray(),
    db.konten.toArray(),
    db.checklist.toArray(),
  ]);
  return {
    hariIni: hariIni(),
    namaUsaha: profil?.namaUsaha,
    transaksi,
    cekin,
    produk,
    konten,
    checklist,
    ringkasanUsaha: adaJejak('ringkasanUsahaDisimpan'),
    terdeteksi: aksiTerdeteksi(await kumpulkanFakta(transaksi)),
  };
}

const adaIsi = (d: DataUsaha) =>
  Boolean(
    d.transaksi.length ||
    d.cekin ||
    d.konten.length ||
    d.checklist.length ||
    d.ringkasanUsaha ||
    d.namaUsaha,
  );

const sumberDariUrl = (): Sumber | null => {
  const s = new URLSearchParams(location.search).get('sumber');
  return s === 'contoh' || s === 'perangkat' ? s : null;
};

const KOSONG: ReadonlySet<LangkahContoh> = new Set();
const MS_KETUK_CERITA = 1700;
const MS_KABAR = 5000;

export function useToko() {
  const [pilihan, setPilihan] = useState(sumberDariUrl);
  const [langkah, setLangkah] = useState(KOSONG);
  const [cerita, setCerita] = useState(false);
  const [terpilih, setTerpilih] = useState<ObjekId | null>(null);
  // Sebagian jejak ada di localStorage, yang tidak dipantau Dexie saat berubah di tab lain.
  const [jejak, setJejak] = useState(0);
  useEffect(() => {
    const baca = () => setJejak((n) => n + 1);
    addEventListener('storage', baca);
    return () => removeEventListener('storage', baca);
  }, []);
  const perangkat = useLiveQuery(() => bacaPerangkat().catch(() => 'gagal' as const), [jejak]);

  // Sekali saja, saat data perangkat pertama terbaca: contoh hanya untuk perangkat yang kosong.
  if (pilihan === null && perangkat !== undefined) {
    setPilihan(perangkat !== 'gagal' && adaIsi(perangkat) ? 'perangkat' : 'contoh');
  }
  const sumber = pilihan ?? 'contoh';
  const terbaca = perangkat === 'gagal' ? undefined : perangkat;
  const keadaan = useMemo(
    () => susunKeadaan(sumber === 'perangkat' && terbaca ? terbaca : dataContoh(langkah)),
    [sumber, terbaca, langkah],
  );

  const asal = sumber === 'perangkat' ? (terbaca ? 'perangkat' : 'menunggu') : 'contoh';
  const [lalu, setLalu] = useState({ asal, keadaan });
  const [kabar, setKabar] = useState<Peristiwa | null>(null);
  /** Berapa kali tiap benda bereaksi. Angka yang naik memutar geraknya sekali lagi. */
  const [reaksi, setReaksi] = useState<Partial<Record<ObjekId, number>>>({});
  if (lalu.keadaan !== keadaan) {
    setLalu({ asal, keadaan });
    const seasal = lalu.asal === asal;
    setKabar(seasal ? kabarBerikut(kabar, lalu.keadaan, keadaan) : null);
    setReaksi((r) => {
      if (!seasal) return {};
      const naik = { ...r };
      for (const { objek } of bandingkan(lalu.keadaan, keadaan))
        naik[objek] = (naik[objek] ?? 0) + 1;
      return naik;
    });
  }

  useEffect(() => {
    if (!kabar) return;
    const t = setTimeout(() => setKabar(null), MS_KABAR);
    return () => clearTimeout(t);
  }, [kabar]);

  // Cerita: dekati bendanya dulu, baru langkahnya terjadi.
  useEffect(() => {
    if (!cerita) return;
    const berikut = LANGKAH_CONTOH.find((l) => !langkah.has(l.id));
    const t = setTimeout(() => {
      if (!berikut) {
        setCerita(false);
        setTerpilih(null);
      } else if (terpilih !== berikut.objek) {
        setKabar(null);
        setTerpilih(berikut.objek);
      } else setLangkah(new Set([...langkah, berikut.id]));
    }, MS_KETUK_CERITA);
    return () => clearTimeout(t);
  }, [cerita, langkah, terpilih]);

  return {
    sumber,
    keadaan,
    kabar,
    reaksi,
    terpilih,
    cerita,
    langkah,
    memuat: sumber === 'perangkat' && perangkat === undefined,
    gagal: sumber === 'perangkat' && perangkat === 'gagal',
    kosong: sumber === 'perangkat' && terbaca !== undefined && !adaIsi(terbaca),
    gantiSumber(s: Sumber) {
      setPilihan(s);
      setCerita(false);
    },
    /** Kabar benda lain berhenti di sini, supaya Cilin bicara tentang benda yang dipilih. */
    pilih(id: ObjekId | null) {
      setKabar(null);
      setTerpilih((lama) => (lama === id ? null : id));
    },
    lakukan(id: LangkahContoh) {
      setCerita(false);
      setLangkah(new Set([...langkah, id]));
    },
    jalankanCerita() {
      if (langkah.size === LANGKAH_CONTOH.length) setLangkah(KOSONG);
      setCerita(!cerita);
    },
    ulangi() {
      setCerita(false);
      setKabar(null);
      setTerpilih(null);
      setLangkah(KOSONG);
    },
  };
}

export type Toko = ReturnType<typeof useToko>;
