/** `npm run eval`: butuh AI_PROVIDER, AI_API_KEY, dan AI_MODEL di .env. Hasilnya di eval/last-run.md. */
import { writeFileSync } from 'node:fs';
import { PenyediaGemini } from '../apps/api/src/ai/gemini.js';
import { muatKonfigurasi } from '../apps/api/src/konfigurasi.js';
import { evaluasi } from './penilai.js';

const { ai } = muatKonfigurasi();
if (!ai) throw new Error('Evaluasi memakai AI sungguhan. Set DEMO_MODE=false di .env.');
const hariIni = new Intl.DateTimeFormat('sv-SE').format(new Date());
const { laporan, lulus } = await evaluasi(new PenyediaGemini(ai), ai.model, hariIni);
writeFileSync(new URL('last-run.md', import.meta.url), laporan);
console.log(laporan);
process.exitCode = lulus ? 0 : 1;
