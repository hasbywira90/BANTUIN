/** Respons demo umum: chat. Dicocokkan dari pesan pengguna terakhir. */
import { DEMO_CHAT, type ChatReq, type ChatRes } from '@bantuin/shared';
import { normalTeks, salin } from './cocok.js';

const terakhirPengguna = (req: Pick<ChatReq, 'pesan'>) =>
  [...req.pesan].reverse().find((p) => p.peran === 'pengguna')?.isi ?? '';

export function demoChat(req: ChatReq): ChatRes | null {
  return normalTeks(terakhirPengguna(req)) === normalTeks(terakhirPengguna(DEMO_CHAT.masukan))
    ? salin(DEMO_CHAT.respons)
    : null;
}
