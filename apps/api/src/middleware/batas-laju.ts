/** Batas laju per IP (API.md 4): 60/menit semua `/api`, 12/menit `/api/ai/*`. */
import type { Request, RequestHandler } from 'express';
import { rateLimit, type RateLimitInfo } from 'express-rate-limit';
import { GalatApi, kirimGalat } from './galat.js';

export const BATAS_API_PER_MENIT = 60;
export const BATAS_AI_PER_MENIT = 12;

export function batasLaju(batasPerMenit: number): RequestHandler {
  return rateLimit({
    windowMs: 60_000,
    limit: batasPerMenit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (req, res) => {
      const info = (req as Request & { rateLimit?: RateLimitInfo }).rateLimit;
      const reset = info?.resetTime?.getTime() ?? Date.now() + 60_000;
      const detik = Math.max(1, Math.ceil((reset - Date.now()) / 1000));
      kirimGalat(res, new GalatApi('rate_limited', undefined, detik));
    },
  });
}
