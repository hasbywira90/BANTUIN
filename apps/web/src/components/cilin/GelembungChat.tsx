import type { Ekspresi } from '@bantuin/shared';
import type { ReactNode } from 'react';
import { Cilin } from './Cilin.js';

export interface PropsGelembung {
  peran: 'pengguna' | 'cilin';
  children: ReactNode;
  /** Ekspresi avatar untuk gelembung Cilin. */
  ekspresi?: Ekspresi;
}

/** Gelembung chat: Cilin kiri (putih bergaris, avatar 40 px), pengguna kanan hijau (DESIGN 5). */
export function GelembungChat({ peran, children, ekspresi = 'senang' }: PropsGelembung) {
  if (peran === 'pengguna') {
    return (
      <div className="gelembung-baris gelembung-baris-pengguna">
        <div className="gelembung gelembung-pengguna">
          <span className="sr-only">Kakak: </span>
          {children}
        </div>
      </div>
    );
  }
  return (
    <div className="gelembung-baris">
      <Cilin ekspresi={ekspresi} dekoratif />
      <div className="gelembung gelembung-cilin">
        <span className="sr-only">Cilin: </span>
        {children}
      </div>
    </div>
  );
}
