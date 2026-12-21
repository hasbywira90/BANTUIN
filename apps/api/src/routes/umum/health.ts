/** GET /api/health (API.md 3.1). Tidak pernah memuat kunci. */
import type { HealthRes } from '@bantuin/shared';
import { Router } from 'express';

export function ruteHealth(info: HealthRes): Router {
  const router = Router();
  router.get('/health', (_req, res) => {
    res.json(info);
  });
  return router;
}
