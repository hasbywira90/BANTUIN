import express, { type Express } from 'express';

/**
 * Membuat aplikasi Express. Rute, middleware keamanan, dan penyedia AI ditambahkan di PR-002.
 */
export function createApp(): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '8kb' }));
  return app;
}
