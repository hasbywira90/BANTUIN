import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { buatRouter } from './app/router.js';
import { PenyediaToast } from './components/umum/Toast.js';
import './styles/base.css';
import './components/umum/umum.css';
import './components/cilin/cilin.css';
import './components/catetin/catetin.css';
import './components/cekin/cekin.css';
import './components/ramein/ramein.css';
import './components/siapin/siapin.css';
import './components/pengaturan/pengaturan.css';
import './app/shell.css';

const akar = document.getElementById('root');
if (!akar) throw new Error('Elemen #root tidak ditemukan');

createRoot(akar).render(
  <StrictMode>
    <PenyediaToast>
      <RouterProvider router={buatRouter()} />
    </PenyediaToast>
  </StrictMode>,
);
