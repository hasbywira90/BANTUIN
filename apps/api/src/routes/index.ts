/** Memasang semua rute AI, per modul. */
import { Router } from 'express';
import type { EntriKb } from '@bantuin/shared';
import { ruteExplain } from './catetin/explain.js';
import { ruteParse } from './catetin/parse.js';
import { ruteCekinInterpret } from './cekin/interpret.js';
import { ruteCekinPlan } from './cekin/plan.js';
import { ruteContent } from './ramein/content.js';
import { ruteAI, type DepsRuteAI } from './rute-ai.js';
import { ruteSiapinAsk } from './siapin/ask.js';
import { ruteSiapinSummary } from './siapin/summary.js';
import { ruteChat } from './umum/chat.js';

export function ruteSemuaAI(deps: DepsRuteAI, kb: readonly EntriKb[]): Router {
  const router = Router();
  // Umum
  router.use(ruteAI(ruteChat, deps));
  // Catetin
  router.use(ruteAI(ruteParse, deps));
  router.use(ruteAI(ruteExplain, deps));
  // Cekin
  router.use(ruteAI(ruteCekinInterpret, deps));
  router.use(ruteAI(ruteCekinPlan, deps));
  // Ramein
  router.use(ruteAI(ruteContent, deps));
  // Siapin
  router.use(ruteAI(ruteSiapinAsk(kb), deps));
  router.use(ruteAI(ruteSiapinSummary, deps));
  return router;
}
