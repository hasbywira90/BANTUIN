import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { brotliCompressSync, gzipSync } from 'node:zlib';
import {
  DEMO_CEKIN_INTERPRET,
  DEMO_CEKIN_PLAN,
  DEMO_CHAT,
  DEMO_CONTENT,
  DEMO_EXPLAIN,
  DEMO_PARSE,
  DEMO_SIAPIN_ASK,
  DEMO_SIAPIN_SUMMARY,
  GalatRes,
} from '@bantuin/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { PenyediaGemini } from '../../ai/gemini.js';
import { GalatPenyediaAI } from '../../ai/provider.js';
import { BATAS_AI_PER_MENIT } from '../../middleware/batas-laju.js';
import { HEADER_MODE } from '../../routes/rute-ai.js';
import { KUNCI_UJI, PenyediaTiruan, appDemo, appUji } from '../bantu.js';

const CONTOH = [
  ['/api/ai/chat', DEMO_CHAT],
  ['/api/ai/parse-transactions', DEMO_PARSE],
  ['/api/ai/explain', DEMO_EXPLAIN],
  ['/api/ai/cekin/interpret', DEMO_CEKIN_INTERPRET],
  ['/api/ai/cekin/plan', DEMO_CEKIN_PLAN],
  ['/api/ai/content', DEMO_CONTENT],
  ['/api/ai/siapin/ask', DEMO_SIAPIN_ASK],
  ['/api/ai/siapin/summary', DEMO_SIAPIN_SUMMARY],
] as const;

describe('mode demo', () => {
  it.each(CONTOH)('%s menjawab contoh demo dengan header mode demo', async (jalur, contoh) => {
    const { app } = appDemo();
    const res = await request(app).post(jalur).send(contoh.masukan);
    expect(res.status).toBe(200);
    expect(res.headers[HEADER_MODE.toLowerCase()]).toBe('demo');
    expect(res.body).toEqual(JSON.parse(JSON.stringify(contoh.respons)));
  });

  it('masukan di luar contoh → 503 ai_unavailable', async () => {
    const { app } = appDemo();
    const res = await request(app)
      .post('/api/ai/chat')
      .send({ ...DEMO_CHAT.masukan, pesan: [{ peran: 'pengguna', isi: 'pertanyaan lain' }] });
    expect(res.status).toBe(503);
    expect(GalatRes.parse(res.body).error.code).toBe('ai_unavailable');
  });

  it('health melaporkan mode demo', async () => {
    const res = await request(appDemo().app).get('/api/health');
    expect(res.body).toMatchObject({ ok: true, mode: 'demo', penyedia: 'demo' });
  });
});

describe('validasi dan batas isi', () => {
  it('isi tidak lolos skema → 400 validation_error', async () => {
    const res = await request(appDemo().app).post('/api/ai/parse-transactions').send({ teks: '' });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: { code: 'validation_error', message: expect.any(String), retryable: false },
    });
  });

  it('JSON rusak → 400', async () => {
    const res = await request(appDemo().app)
      .post('/api/ai/chat')
      .set('content-type', 'application/json')
      .send('{"rusak":');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('validation_error');
  });

  it('isi melebihi batas rute → 413 payload_too_large', async () => {
    const res = await request(appDemo().app)
      .post('/api/ai/parse-transactions')
      .send({ teks: 'a'.repeat(2000), hariIni: '2026-12-21' });
    expect(res.status).toBe(413);
    expect(res.body.error.code).toBe('payload_too_large');
  });

  it('jalur tidak dikenal → 404 berbentuk galat API', async () => {
    const res = await request(appDemo().app).get('/api/tidak-ada');
    expect(res.status).toBe(404);
    expect(GalatRes.safeParse(res.body).success).toBe(true);
  });
});

describe('batas laju', () => {
  it(`permintaan AI ke-${BATAS_AI_PER_MENIT + 1} dalam semenit → 429 dengan Retry-After`, async () => {
    const { app } = appDemo();
    for (let i = 0; i < BATAS_AI_PER_MENIT; i++) {
      const ok = await request(app).post('/api/ai/chat').send(DEMO_CHAT.masukan);
      expect(ok.status).toBe(200);
    }
    const res = await request(app).post('/api/ai/chat').send(DEMO_CHAT.masukan);
    expect(res.status).toBe(429);
    expect(res.body.error).toMatchObject({ code: 'rate_limited', retryable: true });
    expect(Number(res.headers['retry-after'])).toBeGreaterThan(0);
  });
});

describe('anggaran harian', () => {
  it('habis → 429 quota_exceeded tanpa memanggil penyedia', async () => {
    const penyedia = new PenyediaTiruan();
    const { app } = appUji({ penyedia, konfigurasi: { anggaranHarian: 0 } });
    const res = await request(app)
      .post('/api/ai/chat')
      .send({ ...DEMO_CHAT.masukan, pesan: [{ peran: 'pengguna', isi: 'lain' }] });
    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe('quota_exceeded');
    expect(res.body.error.message).toContain('jatah bantuan AI sudah habis');
    expect(penyedia.panggilan).toHaveLength(0);
  });

  it('habis tetapi masukan contoh demo → jawaban demo', async () => {
    const { app } = appUji({ konfigurasi: { anggaranHarian: 0 } });
    const res = await request(app).post('/api/ai/chat').send(DEMO_CHAT.masukan);
    expect(res.status).toBe(200);
    expect(res.headers[HEADER_MODE.toLowerCase()]).toBe('demo');
  });
});

describe('galat penyedia', () => {
  it('penyedia gagal → 503 ai_unavailable dengan pesan DESIGN 9.2', async () => {
    const penyedia = new PenyediaTiruan([
      new GalatPenyediaAI('status', true, 500),
      new GalatPenyediaAI('status', true, 500),
    ]);
    const { app } = appUji({ penyedia });
    const res = await request(app)
      .post('/api/ai/chat')
      .send({ ...DEMO_CHAT.masukan, pesan: [{ peran: 'pengguna', isi: 'lain' }] });
    expect(res.status).toBe(503);
    expect(res.body.error).toEqual({
      code: 'ai_unavailable',
      message: 'Aku lagi kesulitan menjawab. Coba lagi sebentar lagi ya, Kak.',
      retryable: true,
    });
  });

  it('keluaran tidak valid dua kali → 502 ai_invalid_output', async () => {
    const penyedia = new PenyediaTiruan([{ salah: 1 }, { salah: 2 }]);
    const { app } = appUji({ penyedia });
    const res = await request(app)
      .post('/api/ai/chat')
      .send({ ...DEMO_CHAT.masukan, pesan: [{ peran: 'pengguna', isi: 'lain' }] });
    expect(res.status).toBe(502);
    expect(res.body.error.code).toBe('ai_invalid_output');
    expect(penyedia.panggilan).toHaveLength(2);
  });
});

describe('rahasia dan log', () => {
  it('kunci tidak pernah muncul di respons maupun log, dan log hanya memuat kolom yang diizinkan', async () => {
    const f = (async () => new Response('galat', { status: 500 })) as unknown as typeof fetch;
    const penyedia = new PenyediaGemini({ kunci: KUNCI_UJI, model: 'm', fetch: f });
    const { app, log } = appUji({ penyedia });
    const rahasiaPengguna = 'teks-pribadi-pengguna-xyz';

    const jawaban = [
      await request(app).get('/api/health'),
      await request(app)
        .post('/api/ai/chat?q=rahasia')
        .send({ ...DEMO_CHAT.masukan, pesan: [{ peran: 'pengguna', isi: rahasiaPengguna }] }),
      await request(app).post('/api/ai/parse-transactions').send({ teks: rahasiaPengguna }),
    ];
    for (const r of jawaban) {
      const semua = JSON.stringify(r.headers) + r.text;
      expect(semua).not.toContain(KUNCI_UJI);
    }

    expect(log).toHaveLength(3);
    for (const c of log) {
      expect(Object.keys(c).sort()).toEqual(
        expect.arrayContaining(['durasiMs', 'jalur', 'metode', 'status']),
      );
      expect(
        Object.keys(c).every((k) => ['metode', 'jalur', 'status', 'durasiMs', 'kode'].includes(k)),
      ).toBe(true);
    }
    const teksLog = JSON.stringify(log);
    expect(teksLog).not.toContain(KUNCI_UJI);
    expect(teksLog).not.toContain(rahasiaPengguna);
    expect(teksLog).not.toContain('rahasia');
    expect(log[1]).toMatchObject({
      metode: 'POST',
      jalur: '/api/ai/chat',
      status: 503,
      kode: 'ai_unavailable',
    });
    expect(log[2]).toMatchObject({ status: 400, kode: 'validation_error' });
  });

  it('health live tidak memuat kunci', async () => {
    const res = await request(appUji().app).get('/api/health');
    expect(res.body).toMatchObject({ ok: true, mode: 'live', penyedia: 'tiruan' });
    expect(res.body.versi).toMatch(/^\d+\.\d+\.\d+/);
    expect(res.text).not.toContain(KUNCI_UJI);
  });
});

describe('keamanan HTTP', () => {
  it('memasang CSP dan tidak membocorkan x-powered-by', async () => {
    const res = await request(appDemo().app).get('/api/health');
    expect(res.headers['content-security-policy']).toContain("default-src 'self'");
    expect(res.headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(res.headers['x-powered-by']).toBeUndefined();
    // Perintah ini membuat aplikasi kosong saat dibuka lewat http://alamat-wifi.
    expect(res.headers['content-security-policy']).not.toContain('upgrade-insecure-requests');
  });

  it('CORS hanya untuk asal yang diizinkan', async () => {
    const { app } = appUji({
      konfigurasi: { modeDemo: true, ai: null, asalDiizinkan: ['https://bantuin.id'] },
    });
    const ok = await request(app).get('/api/health').set('origin', 'https://bantuin.id');
    expect(ok.headers['access-control-allow-origin']).toBe('https://bantuin.id');
    const tolak = await request(app).get('/api/health').set('origin', 'https://jahat.example');
    expect(tolak.headers['access-control-allow-origin']).toBeUndefined();
  });
});

describe('penyajian web produksi', () => {
  it('melayani berkas statis dan fallback SPA, /api tetap JSON', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'bantuin-web-'));
    mkdirSync(path.join(dir, 'assets'));
    writeFileSync(path.join(dir, 'index.html'), '<!doctype html><title>BANTUIN</title>');
    writeFileSync(path.join(dir, 'assets', 'a.js'), 'console.log(1)');
    writeFileSync(path.join(dir, 'pasang.js'), 'console.log(2)');
    const { app } = appUji({
      konfigurasi: { modeDemo: true, ai: null, produksi: true },
      direktoriWeb: dir,
    });

    const aset = await request(app).get('/assets/a.js');
    expect(aset.text).toBe('console.log(1)');
    // Hanya plugin tombol yang boleh dimuat landing page UMKM di domain lain (ADR-024).
    expect(aset.headers['cross-origin-resource-policy']).toBe('same-origin');
    const plugin = await request(app).get('/pasang.js');
    expect(plugin.text).toBe('console.log(2)');
    expect(plugin.headers['cross-origin-resource-policy']).toBe('cross-origin');
    const spa = await request(app).get('/app/catetin');
    expect(spa.status).toBe(200);
    expect(spa.text).toContain('BANTUIN');
    // Pemeriksa tautan dan pemantau layanan memakai HEAD.
    expect((await request(app).head('/app/catetin')).status).toBe(200);
    // Berkas versi lama tidak boleh dijawab HTML, nanti tersimpan sebagai skrip oleh service worker.
    expect((await request(app).get('/assets/lama.js')).status).toBe(404);
    expect((await request(app).get('/api/tidak-ada')).status).toBe(404);
  });

  it('mengirim aset terkompresi sesuai Accept-Encoding, sisanya apa adanya', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'bantuin-web-'));
    const isi = 'console.log(1)';
    writeFileSync(path.join(dir, 'index.html'), '<!doctype html><title>BANTUIN</title>');
    writeFileSync(path.join(dir, 'a.js'), isi);
    writeFileSync(path.join(dir, 'a.js.br'), brotliCompressSync(isi));
    writeFileSync(path.join(dir, 'a.js.gz'), gzipSync(isi));
    writeFileSync(path.join(dir, 'huruf.woff2'), isi);
    const { app } = appUji({
      konfigurasi: { modeDemo: true, ai: null, produksi: true },
      direktoriWeb: dir,
    });

    for (const [diminta, sandi] of [
      ['gzip, deflate, br, zstd', 'br'],
      ['gzip', 'gzip'],
    ] as const) {
      const res = await request(app).get('/a.js?v=1').set('Accept-Encoding', diminta);
      expect(res.headers['content-encoding']).toBe(sandi);
      expect(res.headers['content-type']).toBe('text/javascript; charset=utf-8');
      expect(res.headers['vary']).toContain('Accept-Encoding');
      expect(res.text).toBe(isi);
    }
    const polos = await request(app).get('/a.js').set('Accept-Encoding', 'identity');
    expect(polos.headers['content-encoding']).toBeUndefined();
    expect(polos.headers['vary']).toContain('Accept-Encoding');
    expect(polos.text).toBe(isi);
    const huruf = await request(app).get('/huruf.woff2').set('Accept-Encoding', 'br');
    expect(huruf.headers['content-encoding']).toBeUndefined();
  });
});
