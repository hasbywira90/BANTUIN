import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HalamanToko } from '../inti/HalamanToko.js';
import { Adegan3d } from './Adegan3d.js';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HalamanToko judul="Toko 3D" Adegan={Adegan3d} />
  </StrictMode>,
);
