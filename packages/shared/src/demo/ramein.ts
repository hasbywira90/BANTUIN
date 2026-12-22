/** Fixture demo Ramein: content (keripik singkong, klaim pengguna "tanpa MSG"). */
import type { ContentReq, ContentRes } from '../schemas/ramein/api.js';
import type { ContohDemo } from './jenis.js';

export const DEMO_CONTENT: ContohDemo<ContentReq, ContentRes> = {
  masukan: {
    produk: {
      nama: 'Keripik singkong pedas manis',
      hargaJual: 15_000,
      targetPembeli: 'anak sekolah',
      klaimDiberikanPengguna: ['tanpa MSG'],
    },
    jenisUsaha: 'kuliner',
    nada: 'santai',
    jenis: ['deskripsi', 'caption', 'wa', 'kalender'],
  },
  respons: {
    deskripsi:
      'Keripik singkong pedas manis yang renyah, cocok buat camilan sepulang sekolah. Rasa pedasnya pas, manisnya bikin nagih, dan dibuat tanpa MSG. Harganya Rp15.000 per bungkus.',
    caption: [
      {
        gaya: 'santai',
        teks: 'Pulang sekolah enaknya ngemil yang kriuk. Keripik singkong pedas manis siap nemenin! 🌶️',
      },
      {
        gaya: 'promo',
        teks: 'Keripik singkong pedas manis cuma Rp15.000 sebungkus. Pesan sekarang lewat WA ya!',
      },
      {
        gaya: 'bercerita',
        teks: 'Tiap pagi singkongnya kami iris tipis, lalu digoreng sampai renyah dan dibalur bumbu pedas manis tanpa MSG.',
      },
    ],
    wa: 'Halo Kak! Keripik singkong pedas manis sudah ready lagi. Renyah, pedasnya pas, tanpa MSG. Rp15.000 per bungkus. Mau pesan berapa bungkus? 😊',
    kalender: [
      {
        hari: 1,
        jenis: 'cerita',
        ide: 'Kenalan dengan keripik singkong pedas manis',
        pembuka: 'Ini dia camilan andalan kami!',
      },
      {
        hari: 2,
        jenis: 'di_balik_layar',
        ide: 'Proses mengiris dan menggoreng singkong',
        pembuka: 'Intip dapur kami pagi ini, yuk.',
      },
      {
        hari: 3,
        jenis: 'edukasi',
        ide: 'Cara menyimpan keripik supaya tetap renyah',
        pembuka: 'Keripik melempem? Coba tips ini.',
      },
      {
        hari: 4,
        jenis: 'promo',
        ide: 'Harga Rp15.000 per bungkus',
        pembuka: 'Camilan kriuk, harga bersahabat.',
      },
      {
        hari: 5,
        jenis: 'interaksi',
        ide: 'Tanya level pedas favorit pembeli',
        pembuka: 'Tim pedas atau tim manis?',
      },
      {
        hari: 6,
        jenis: 'testimoni',
        ide: 'Bagikan pesan dari pembeli (dengan izin)',
        pembuka: 'Kata mereka yang sudah coba...',
      },
      {
        hari: 7,
        jenis: 'promo',
        ide: 'Ajak pesan untuk stok akhir pekan',
        pembuka: 'Akhir pekan lebih seru dengan camilan.',
      },
    ],
    perluTinjau: false,
  },
};

/** Tutup Toko tanpa HPP: produk andalan dari contoh catat ("es teh" 5 ribuan), hanya teks WA. */
export const DEMO_CONTENT_TUTUP: ContohDemo<ContentReq, ContentRes> = {
  masukan: {
    produk: { nama: 'es teh', hargaJual: 5_000, klaimDiberikanPengguna: [] },
    nada: 'santai',
    jenis: ['wa'],
  },
  respons: {
    wa: 'Halo Kak! Besok es teh segar siap lagi, cocok buat siang yang panas. Cuma Rp5.000 per gelas. Mau dipesankan berapa gelas? 😊',
    perluTinjau: false,
  },
};

/** Tutup Toko dengan Promo Aman: diskon 10% → Rp4.500 (angka dari `hargaSetelahDiskon`). */
export const DEMO_CONTENT_TUTUP_PROMO: ContohDemo<ContentReq, ContentRes> = {
  masukan: {
    ...DEMO_CONTENT_TUTUP.masukan,
    promo: { diskonPersen: 10, hargaPromo: 4_500 },
  },
  respons: {
    wa: 'Halo Kak! Besok ada promo es teh: diskon 10%, jadi cuma Rp4.500 per gelas (biasanya Rp5.000). Segar buat nemenin siang. Mau dipesankan berapa gelas? 😊',
    perluTinjau: false,
  },
};
