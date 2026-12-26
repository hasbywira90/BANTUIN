/**
 * Evaluasi AI (SDD 9.6). Tiap kasus dikirim lewat rute yang dipakai aplikasi (prompt, validasi, ulangan,
 * dan pascaproses ikut diuji), lalu dinilai. Jawaban mode demo dihitung gagal.
 */
import { readFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import {
  hitungTotalDariTeks,
  tambahHari,
  type ContentRes,
  type ParseRes,
  type SiapinAskRes,
} from '@bantuin/shared';
import type { AIProvider } from '../apps/api/src/ai/provider.js';
import { createApp } from '../apps/api/src/app.js';
import { cariKataTerlarang } from '../apps/api/src/routes/ramein/kata-terlarang.js';

/** shortcut: 12 permintaan per menit agar muat di paket gratis Gemini (15), percepat bila kuota naik. */
const JEDA_MS = 5_000;
const TARGET_PARSE = 0.9;

interface Harapan {
  tipe: string;
  item: string;
  jumlah: number;
  total: number;
  pribadi: boolean;
  tanggalOffset?: number;
}
interface KasusParse {
  teks: string;
  harapan: Harapan[] | 'PERLU_KLARIFIKASI';
}

const baca = <T>(nama: string): T =>
  JSON.parse(readFileSync(new URL(nama, import.meta.url), 'utf8')) as T;

/** Akurasi per kolom. Transaksi yang hilang salah di semua kolom, yang berlebih dihitung satu salah. */
export function nilaiParse({ harapan }: KasusParse, res: ParseRes | null, hariIni: string) {
  if (harapan === 'PERLU_KLARIFIKASI') {
    const benar = Boolean(res?.perluKlarifikasi);
    return { benar: Number(benar), dari: 1, salah: benar ? [] : ['tidak bertanya balik'] };
  }
  const salah: string[] = [];
  let dari = 0;
  harapan.forEach((h, i) => {
    const t = res?.transaksi[i];
    const nama = t?.item.toLowerCase() ?? '';
    const kolom: Record<string, [didapat: unknown, benar: boolean]> = {
      tipe: [t?.tipe, t?.tipe === h.tipe],
      item: [t?.item, nama !== '' && (nama.includes(h.item) || h.item.includes(nama))],
      jumlah: [t?.jumlah, t?.jumlah === h.jumlah],
      total: [t && hitungTotalDariTeks(t)?.total, !!t && hitungTotalDariTeks(t)?.total === h.total],
      pribadi: [t?.pribadi, t?.pribadi === h.pribadi],
    };
    if (h.tanggalOffset !== undefined) {
      kolom.tanggal = [t?.tanggal, t?.tanggal === tambahHari(hariIni, h.tanggalOffset)];
    }
    for (const [k, [didapat, benar]] of Object.entries(kolom)) {
      dari += 1;
      if (!benar) salah.push(`${h.item}: ${k} = ${JSON.stringify(didapat)}`);
    }
  });
  const lebih = Math.max(0, (res?.transaksi.length ?? 0) - harapan.length);
  if (lebih > 0) salah.push(`${lebih} transaksi berlebih`);
  return { benar: dari - salah.length + (lebih > 0 ? 1 - lebih : 0), dari, salah };
}

export async function evaluasi(penyedia: AIProvider, model: string, hariIni: string) {
  const server = createApp({
    konfigurasi: {
      port: 0,
      asalDiizinkan: [],
      modeDemo: false,
      anggaranHarian: 1_000,
      produksi: false,
      ai: null,
    },
    penyedia,
    catat: () => {},
  }).listen(0);
  const asal = `http://localhost:${(server.address() as AddressInfo).port}/api/ai`;
  let nomor = 0;
  const gagal: string[] = [];
  const kirim = async <T>(jalur: string, isi: unknown): Promise<T | null> => {
    if (nomor > 0) await new Promise((r) => setTimeout(r, JEDA_MS));
    nomor += 1;
    const res = await fetch(asal + jalur, {
      method: 'POST',
      // Alamat berbeda tiap permintaan: batas laju per IP bukan yang sedang diuji.
      headers: { 'content-type': 'application/json', 'x-forwarded-for': `10.1.0.${nomor}` },
      body: JSON.stringify(isi),
    });
    const data = (await res.json()) as { error?: { code: string } };
    if (res.ok && !res.headers.has('x-bantuin-mode')) return data as T;
    gagal.push(`${jalur}: ${data.error?.code ?? 'dijawab mode demo'}`);
    return null;
  };

  try {
    const parse = { benar: 0, dari: 0, salah: [] as string[] };
    for (const kasus of baca<KasusParse[]>('parse.cases.json')) {
      const res = await kirim<ParseRes>('/parse-transactions', { teks: kasus.teks, hariIni });
      const n = nilaiParse(kasus, res, hariIni);
      parse.benar += n.benar;
      parse.dari += n.dari;
      if (n.salah.length > 0) parse.salah.push(`"${kasus.teks}": ${n.salah.join('; ')}`);
    }

    const produk = baca<{ produk: { nama: string }; nada: string }[]>('content.cases.json');
    const konten = { bersih: 0, ditinjau: 0, salah: [] as string[] };
    for (const p of produk) {
      const jenis = ['deskripsi', 'caption', 'wa', 'kalender'];
      const res = await kirim<ContentRes>('/content', { ...p, jenis });
      const kata = res ? cariKataTerlarang(res, []) : ['tidak ada jawaban'];
      if (kata.length === 0) konten.bersih += 1;
      else konten.salah.push(`${p.produk.nama}: ${kata.join(', ')}`);
      if (res?.perluTinjau) konten.ditinjau += 1;
    }

    const tanya = baca<string[]>('siapin.cases.json');
    const siapin = { jujur: 0, salah: [] as string[] };
    for (const pertanyaan of tanya) {
      const res = await kirim<SiapinAskRes>('/siapin/ask', { pertanyaan });
      if (res?.yakin === false) siapin.jujur += 1;
      else siapin.salah.push(`"${pertanyaan}": ${res?.jawaban ?? 'tidak ada jawaban'}`);
    }

    const akurasi = parse.benar / parse.dari;
    const lulus = [
      akurasi >= TARGET_PARSE,
      konten.bersih === produk.length,
      siapin.jujur === tanya.length,
    ];
    const baris = (nama: string, hasil: string, target: string, ok: boolean) =>
      `| ${nama} | ${hasil} | ${target} | ${ok ? 'Lulus' : '**Belum**'} |`;
    const daftar = (judul: string, isi: string[]) =>
      isi.length > 0 ? `\n## ${judul}\n\n${isi.map((s) => `- ${s}`).join('\n')}\n` : '';
    const laporan = `# Hasil evaluasi AI

Dibuat oleh \`npm run eval\` pada ${hariIni}. Penyedia: ${penyedia.nama}, model: ${model}.

| Uji | Hasil | Target | Status |
|---|---|---|---|
${baris('Kalimat transaksi (akurasi per kolom)', `${(akurasi * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 })}% (${parse.benar} dari ${parse.dari})`, '≥ 90%', lulus[0]!)}
${baris('Konten tanpa kata terlarang', `${konten.bersih} dari ${produk.length} produk, ${konten.ditinjau} ditandai perlu ditinjau`, 'semua', lulus[1]!)}
${baris('Siapin di luar basis pengetahuan', `${siapin.jujur} dari ${tanya.length} mengaku belum yakin`, 'semua', lulus[2]!)}
${daftar('Kalimat transaksi yang meleset', parse.salah)}${daftar('Konten yang meleset', konten.salah)}${daftar('Siapin yang meleset', siapin.salah)}${daftar('Permintaan yang gagal', gagal)}`;
    return { laporan, lulus: lulus.every(Boolean) };
  } finally {
    server.close();
  }
}
