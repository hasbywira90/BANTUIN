import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HalamanToko } from '../inti/HalamanToko.js';
import { Adegan25d } from './Adegan25d.js';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HalamanToko judul="Warung 2.5D" Adegan={Adegan25d} />
  </StrictMode>,
);
