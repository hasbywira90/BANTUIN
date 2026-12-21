/**
 * Galat API berbentuk `{ error: { code, message, retryable } }` (API.md 1.1).
 * Pesan memakai teks DESIGN 9.2 bila tersedia.
 */
import type { KodeGalat } from '@bantuin/shared';
import type { ErrorRequestHandler, RequestHandler, Response } from 'express';

const STATUS: Record<KodeGalat, number> = {
  validation_error: 400,
  payload_too_large: 413,
  rate_limited: 429,
  quota_exceeded: 429,
  ai_unavailable: 503,
  ai_invalid_output: 502,
  internal_error: 500,
};

const RETRYABLE: Record<KodeGalat, boolean> = {
  validation_error: false,
  payload_too_large: false,
  rate_limited: true,
  quota_exceeded: false,
  ai_unavailable: true,
  ai_invalid_output: true,
  internal_error: true,
};

export const PESAN_GALAT: Record<KodeGalat, string> = {
  validation_error: 'Isian belum sesuai. Coba periksa lagi ya, Kak.',
  payload_too_large: 'Teksnya terlalu panjang, Kak. Coba dipersingkat.',
  rate_limited: 'Pelan-pelan ya, Kak. Coba lagi sebentar lagi.',
  quota_exceeded:
    'Hari ini jatah bantuan AI sudah habis. Kakak tetap bisa mencatat manual, besok kita lanjut.',
  ai_unavailable: 'Aku lagi kesulitan menjawab. Coba lagi sebentar lagi ya, Kak.',
  ai_invalid_output: 'Aku lagi kesulitan menjawab. Coba lagi sebentar lagi ya, Kak.',
  internal_error: 'Ada yang tidak beres di server. Coba lagi sebentar lagi ya, Kak.',
};

export class GalatApi extends Error {
  override name = 'GalatApi';
  readonly status: number;
  readonly retryable: boolean;

  constructor(
    readonly kode: KodeGalat,
    pesan: string = PESAN_GALAT[kode],
    readonly retryAfterDetik?: number,
  ) {
    super(pesan);
    this.status = STATUS[kode];
    this.retryable = RETRYABLE[kode];
  }
}

export function kirimGalat(res: Response, galat: GalatApi): void {
  res.locals.kodeGalat = galat.kode;
  if (galat.retryAfterDetik !== undefined)
    res.setHeader('Retry-After', String(galat.retryAfterDetik));
  res.status(galat.status).json({
    error: { code: galat.kode, message: galat.message, retryable: galat.retryable },
  });
}

/** Ubah galat body-parser dan galat tak terduga menjadi bentuk API. Tidak mencatat isi permintaan. */
export const penanganGalat: ErrorRequestHandler = (err: unknown, _req, res, next) => {
  if (res.headersSent) return next(err);
  if (err instanceof GalatApi) return kirimGalat(res, err);

  const jenis = (err as { type?: string } | null)?.type;
  if (jenis === 'entity.too.large') return kirimGalat(res, new GalatApi('payload_too_large'));
  if (jenis === 'entity.parse.failed' || jenis === 'encoding.unsupported') {
    return kirimGalat(res, new GalatApi('validation_error', 'Format permintaan tidak valid.'));
  }
  kirimGalat(res, new GalatApi('internal_error'));
};

export const jalurTidakDikenal: RequestHandler = (_req, res) => {
  res.locals.kodeGalat = 'validation_error';
  res.status(404).json({
    error: { code: 'validation_error', message: 'Jalur tidak dikenal.', retryable: false },
  });
};
