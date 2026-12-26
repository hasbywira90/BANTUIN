/** POST /api/ai/chat (API.md 3.9). `niat` hanya daftar putih; server tidak menjalankan aksi. */
import { ChatReq, ChatRes } from '@bantuin/shared';
import { demoChat } from '../../ai/demo/umum.js';
import { promptChat } from '../../ai/prompts/umum/chat.js';
import type { DefinisiRuteAI } from '../rute-ai.js';

export const ruteChat: DefinisiRuteAI<ChatReq, ChatRes> = {
  jalur: '/chat',
  batasIsi: '8kb',
  skemaReq: ChatReq,
  skemaRes: ChatRes,
  suhu: 0.5,
  maksToken: 400,
  prompt: promptChat,
  demo: demoChat,
};
