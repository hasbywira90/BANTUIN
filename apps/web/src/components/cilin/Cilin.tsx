import type { Ekspresi } from '@bantuin/shared';
import berhasil from '../../aset/cilin/cilin-berhasil.svg';
import berpikir from '../../aset/cilin/cilin-berpikir.svg';
import ragu from '../../aset/cilin/cilin-ragu.svg';
import senang from '../../aset/cilin/cilin-senang.svg';

const SUMBER: Record<Ekspresi, string> = { senang, berpikir, berhasil, ragu };

export const ALT_CILIN: Record<Ekspresi, string> = {
  senang: 'Cilin tersenyum',
  berpikir: 'Cilin sedang berpikir',
  berhasil: 'Cilin gembira, berhasil',
  ragu: 'Cilin ragu',
};

const URUTAN: Ekspresi[] = ['senang', 'berpikir', 'berhasil', 'ragu'];

export interface PropsCilin {
  ekspresi: Ekspresi;
  /** avatar 40 px, kosong 96 px. */
  ukuran?: 'avatar' | 'kosong';
  /** `true` bila hanya dekoratif (alt kosong). */
  dekoratif?: boolean;
}

/**
 * Maskot Cilin (DESIGN 2.2). Keempat ekspresi ditumpuk dan berganti dengan cross-fade 150 ms;
 * tanpa animasi bila `prefers-reduced-motion`.
 */
export function Cilin({ ekspresi, ukuran = 'avatar', dekoratif = false }: PropsCilin) {
  return (
    <span
      className={`cilin cilin-${ukuran}`}
      role={dekoratif ? undefined : 'img'}
      aria-label={dekoratif ? undefined : ALT_CILIN[ekspresi]}
      aria-hidden={dekoratif || undefined}
      data-ekspresi={ekspresi}
    >
      {URUTAN.map((e) => (
        <img
          key={e}
          src={SUMBER[e]}
          alt=""
          className={e === ekspresi ? 'cilin-aktif' : undefined}
          draggable={false}
        />
      ))}
    </span>
  );
}
