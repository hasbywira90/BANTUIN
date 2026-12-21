/** Rekomendasi kanal jualan (PRD RAM-08), dari jenis usaha dan kanal yang sudah dipakai. */
import type { JenisUsaha, Kanal } from '../../schemas/umum/dasar.js';

export type KanalOnline = Extract<Kanal, 'wa' | 'medsos' | 'marketplace'>;

export const NAMA_KANAL: Record<KanalOnline, string> = {
  wa: 'WhatsApp',
  medsos: 'Instagram atau media sosial',
  marketplace: 'Marketplace',
};

const URUTAN: Record<JenisUsaha, readonly KanalOnline[]> = {
  kuliner: ['wa', 'medsos', 'marketplace'],
  fashion: ['medsos', 'marketplace', 'wa'],
  kerajinan: ['medsos', 'marketplace', 'wa'],
  jasa: ['wa', 'medsos', 'marketplace'],
  pertanian: ['wa', 'marketplace', 'medsos'],
  lainnya: ['wa', 'medsos', 'marketplace'],
};

const ALASAN: Record<KanalOnline, string> = {
  wa: 'Pelanggan dekat paling mudah dihubungi dan diajak pesan ulang lewat WhatsApp.',
  medsos: 'Foto dan video produk mudah dilihat calon pembeli baru di media sosial.',
  marketplace: 'Pembeli dari luar kota bisa menemukan dan membayar produk dengan aman.',
};

export interface RekomendasiKanal {
  kanal: KanalOnline;
  nama: string;
  alasan: string;
  sudahDipakai: boolean;
}

export const JUMLAH_REKOMENDASI_KANAL = 2;

/** Dua kanal teratas untuk jenis usaha; kanal yang belum dipakai didahulukan. */
export function rekomendasiKanal(
  jenisUsaha: JenisUsaha,
  kanalDipakai: readonly Kanal[] = [],
): RekomendasiKanal[] {
  const urutan = URUTAN[jenisUsaha];
  const belum = urutan.filter((k) => !kanalDipakai.includes(k));
  const sudah = urutan.filter((k) => kanalDipakai.includes(k));
  return [...belum, ...sudah].slice(0, JUMLAH_REKOMENDASI_KANAL).map((kanal) => ({
    kanal,
    nama: NAMA_KANAL[kanal],
    alasan: ALASAN[kanal],
    sudahDipakai: kanalDipakai.includes(kanal),
  }));
}
