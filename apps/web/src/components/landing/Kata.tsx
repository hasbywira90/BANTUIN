import { Fragment, type CSSProperties, type ReactNode } from 'react';

/**
 * Memecah teks menjadi kata yang naik satu per satu dari balik topeng. Spasi asli tetap ada,
 * jadi pembaca layar dan salin-tempel membaca kalimat utuh. `mulai` menggeser urutan jeda.
 */
export function Kata({ teks, mulai = 0 }: { teks: string; mulai?: number }): ReactNode {
  const daftar = teks.split(' ').filter(Boolean);
  return daftar.map((k, i) => (
    <Fragment key={`${i}-${k}`}>
      {i > 0 && ' '}
      <span className="kata">
        <span className="kata-isi" style={{ '--k': mulai + i } as CSSProperties}>
          {k}
        </span>
      </span>
    </Fragment>
  ));
}
