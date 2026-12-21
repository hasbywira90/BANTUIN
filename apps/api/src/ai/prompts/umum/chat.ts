/** Prompt chat umum Cilin dengan klasifikasi niat (API.md 3.9). */
import type { ChatReq } from '@bantuin/shared';
import { bungkusPengguna, sistem } from '../../persona.js';
import type { Prompt } from '../jenis.js';

export const VERSI_PROMPT_CHAT = 'chat-v1';

const TUGAS = `Tugas: balas pesan terakhir pengguna dengan singkat (maks 3 kalimat) dan pilih niat.
- niat: catat_transaksi (ingin mencatat jual/beli), buat_konten (ingin promosi/caption), buka_cekin (ingin cek kondisi usaha), tanya_siapin (tanya izin/NIB/KUR/PIRT/halal), buka_laporan (ingin lihat untung-rugi), umum (lainnya).
- Kamu TIDAK menjalankan aksi apa pun; aplikasi yang menindaklanjuti niat.
- Jangan menjawab syarat legalitas dari ingatan; arahkan ke Siapin.
- ekspresi: senang, berpikir, berhasil, atau ragu (ragu bila kamu tidak yakin).`;

export function promptChat(req: ChatReq): Prompt {
  const riwayat = req.pesan
    .map((p) =>
      p.peran === 'pengguna'
        ? `Pengguna: ${bungkusPengguna(p.isi)}`
        : `Cilin (riwayat): ${bungkusPengguna(p.isi)}`,
    )
    .join('\n');
  return {
    system: sistem(TUGAS),
    user: [`<hariIni>${req.hariIni}</hariIni>`, `<modul>${req.modul}</modul>`, riwayat].join('\n'),
  };
}
