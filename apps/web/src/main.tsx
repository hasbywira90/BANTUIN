import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { buatRouter } from './app/router.js';
import { PenyediaToast } from './components/umum/Toast.js';
import { tungguSebentar } from './lib/tunggu.js';

const akar = document.getElementById('root');
if (!akar) throw new Error('Elemen #root tidak ditemukan');

const router = buatRouter();
const siap = new Promise<void>((selesai) => {
  if (router.state.initialized) selesai();
  router.subscribe((s) => s.initialized && selesai());
});

// Halaman yang hampir siap langsung tampil utuh, tanpa kedipan status muat.
void tungguSebentar(siap).then(() =>
  createRoot(akar).render(
    <StrictMode>
      <PenyediaToast>
        <RouterProvider router={router} />
      </PenyediaToast>
    </StrictMode>,
  ),
);
