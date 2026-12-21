/** Label antarmuka untuk nilai enum bersama (lintas modul). */
import type { Area, JenisUsaha, Kanal, LamaUsaha, StatusArea } from '@bantuin/shared';
import type { NadaStatus } from '../components/umum/LencanaStatus.js';

export const LABEL_JENIS_USAHA: Record<JenisUsaha, string> = {
  kuliner: 'Kuliner (makanan dan minuman)',
  fashion: 'Fashion',
  kerajinan: 'Kerajinan',
  jasa: 'Jasa',
  pertanian: 'Pertanian',
  lainnya: 'Lainnya',
};

export const LABEL_KANAL: Record<Kanal, string> = {
  langsung: 'Langsung (toko, warung, titip)',
  wa: 'WhatsApp',
  medsos: 'Media sosial',
  marketplace: 'Marketplace',
  reseller: 'Lewat reseller',
};

export const LABEL_LAMA_USAHA: Record<LamaUsaha, string> = {
  kurang6bln: 'Kurang dari 6 bulan',
  '6bln-2thn': '6 bulan sampai 2 tahun',
  lebih2thn: 'Lebih dari 2 tahun',
};

export const LABEL_AREA: Record<Area, string> = {
  pemasaran: 'Pemasaran',
  keuangan: 'Keuangan',
  legalitas: 'Legalitas',
  digital: 'Digital',
};

/** Modul yang dibuka saat kartu area diketuk. */
export const RUTE_AREA: Record<Area, string> = {
  pemasaran: '/app/ramein',
  keuangan: '/app/catetin',
  legalitas: '/app/siapin',
  digital: '/app/cilin',
};

export const LABEL_STATUS: Record<StatusArea, string> = {
  aman: 'Aman',
  perlu_perhatian: 'Perlu perhatian',
  prioritas: 'Prioritas',
};

export const NADA_STATUS: Record<StatusArea, NadaStatus> = {
  aman: 'aman',
  perlu_perhatian: 'perhatian',
  prioritas: 'bahaya',
};
