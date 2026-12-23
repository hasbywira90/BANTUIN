/**
 * Penyedia Google Gemini lewat REST `generateContent`, tanpa SDK.
 * Kunci dikirim lewat header `x-goog-api-key` dan tidak pernah dicatat atau dikembalikan.
 */
import { z } from 'zod';
import {
  GalatKeluaranAI,
  GalatPenyediaAI,
  type AIProvider,
  type OpsiGenerate,
} from './provider.js';

export const URL_DASAR_GEMINI = 'https://generativelanguage.googleapis.com/v1beta';

interface ResponsGemini {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string; thought?: boolean }> };
    finishReason?: string;
  }>;
  promptFeedback?: { blockReason?: string };
}

const cacheSkema = new WeakMap<z.ZodType, unknown>();

/**
 * Keyword yang tidak dikirim ke Gemini. `maxItems` pada larik objek bersarang (mis. 20 transaksi)
 * membuat Gemini menolak skema dengan 400 "too many states for serving". Batasnya tetap
 * ditegakkan zod saat memvalidasi keluaran.
 */
const KEYWORD_DIBUANG = new Set(['$schema', 'maxItems', 'minItems']);

function buangKeyword(nilai: unknown): unknown {
  if (Array.isArray(nilai)) return nilai.map(buangKeyword);
  if (nilai && typeof nilai === 'object') {
    return Object.fromEntries(
      Object.entries(nilai)
        .filter(([k]) => !KEYWORD_DIBUANG.has(k))
        .map(([k, v]) => [k, buangKeyword(v)]),
    );
  }
  return nilai;
}

/** Skema zod → JSON Schema untuk `responseJsonSchema`. Keyword yang tak didukung diabaikan Gemini; zod tetap memvalidasi. */
export function keSkemaJson(schema: z.ZodType): unknown {
  const tersimpan = cacheSkema.get(schema);
  if (tersimpan) return tersimpan;
  const json = buangKeyword(z.toJSONSchema(schema, { io: 'input', unrepresentable: 'any' }));
  cacheSkema.set(schema, json);
  return json;
}

/** Ambil JSON dari teks; buang pagar ```json bila model tetap menambahkannya. */
function uraiJson(teks: string): unknown {
  const bersih = teks
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');
  try {
    return JSON.parse(bersih);
  } catch {
    throw new GalatKeluaranAI('Keluaran bukan JSON yang valid.');
  }
}

export function ringkasMasalahZod(galat: z.ZodError): string {
  return galat.issues
    .slice(0, 5)
    .map((i) => `${i.path.join('.') || '(akar)'}: ${i.message}`)
    .join('; ');
}

export interface OpsiGemini {
  kunci: string;
  model: string;
  fetch?: typeof fetch;
  urlDasar?: string;
}

export class PenyediaGemini implements AIProvider {
  readonly nama = 'gemini';
  private readonly fetch: typeof fetch;
  private readonly url: string;

  constructor(private readonly opsi: OpsiGemini) {
    this.fetch = opsi.fetch ?? globalThis.fetch;
    const dasar = opsi.urlDasar ?? URL_DASAR_GEMINI;
    this.url = `${dasar}/models/${encodeURIComponent(opsi.model)}:generateContent`;
  }

  async generateJSON<T>({
    system,
    user,
    schema,
    maxTokens,
    temperature,
    signal,
  }: OpsiGenerate<T>): Promise<T> {
    const body = {
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: {
        temperature,
        maxOutputTokens: maxTokens,
        responseMimeType: 'application/json',
        responseJsonSchema: keSkemaJson(schema),
      },
    };

    let res: Response;
    try {
      res = await this.fetch(this.url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': this.opsi.kunci },
        body: JSON.stringify(body),
        signal,
      });
    } catch (err) {
      const nama = (err as { name?: string } | null)?.name;
      if (nama === 'AbortError' || nama === 'TimeoutError') {
        throw new GalatPenyediaAI('waktu_habis', false);
      }
      throw new GalatPenyediaAI('jaringan', true);
    }

    if (!res.ok) {
      // Isi galat penyedia tidak dibaca agar tidak ada data yang bocor ke log atau respons;
      // aliran dibatalkan supaya koneksi dilepas.
      void res.body?.cancel().catch(() => undefined);
      throw new GalatPenyediaAI('status', res.status >= 500, res.status);
    }

    let data: ResponsGemini;
    try {
      data = (await res.json()) as ResponsGemini;
    } catch {
      throw new GalatPenyediaAI('status', true, res.status);
    }

    if (data.promptFeedback?.blockReason) {
      throw new GalatKeluaranAI('Permintaan ditolak filter keamanan penyedia.');
    }
    const kandidat = data.candidates?.[0];
    if (kandidat?.finishReason === 'MAX_TOKENS') {
      throw new GalatKeluaranAI('Keluaran terpotong karena terlalu panjang. Persingkat jawaban.');
    }
    const teks = (kandidat?.content?.parts ?? [])
      .filter((p) => !p.thought && typeof p.text === 'string')
      .map((p) => p.text)
      .join('');
    if (!teks) throw new GalatKeluaranAI('Keluaran kosong.');

    const hasil = schema.safeParse(uraiJson(teks));
    if (!hasil.success) {
      throw new GalatKeluaranAI(`Tidak sesuai skema: ${ringkasMasalahZod(hasil.error)}`);
    }
    return hasil.data;
  }
}
