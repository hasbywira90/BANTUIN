/** Fixture demo umum: chat Cilin. */
import type { ChatReq, ChatRes } from '../schemas/umum/api.js';
import type { ContohDemo } from './jenis.js';

export const DEMO_CHAT: ContohDemo<ChatReq, ChatRes> = {
  masukan: {
    modul: 'umum',
    pesan: [{ peran: 'pengguna', isi: 'Halo Cilin' }],
    hariIni: '2026-12-21',
  },
  respons: {
    balasan:
      'Halo Kak, aku Cilin! Mau mulai dari mana? Catat jualan, bikin promosi, atau cek kondisi usaha?',
    niat: 'umum',
    ekspresi: 'senang',
  },
};
