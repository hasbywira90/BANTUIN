/** Alat bantu uji komponen web (lintas modul). */
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { PenyediaToast } from '../components/umum/Toast.js';
import { db, NAMA_TABEL } from '../db/db.js';

export function renderDiRute(isi: ReactNode, jalur = '/', pola = '*') {
  const router = createMemoryRouter([{ path: pola, element: isi }], { initialEntries: [jalur] });
  return render(
    <PenyediaToast>
      <RouterProvider router={router} />
    </PenyediaToast>,
  );
}

export async function kosongkanDb() {
  await Promise.all(NAMA_TABEL.map((t) => db.table(t).clear()));
}

/** `fetch` tiruan yang selalu menjawab JSON tertentu. */
export function fetchTiruan(isi: unknown, opsi: { status?: number; demo?: boolean } = {}) {
  const panggilan: Array<{ url: string; body: unknown }> = [];
  const f = async (url: string, init?: RequestInit) => {
    panggilan.push({ url, body: init?.body ? JSON.parse(String(init.body)) : null });
    return new Response(JSON.stringify(isi), {
      status: opsi.status ?? 200,
      headers: {
        'content-type': 'application/json',
        ...(opsi.demo ? { 'X-Bantuin-Mode': 'demo' } : {}),
      },
    });
  };
  return { f: f as unknown as typeof fetch, panggilan };
}
