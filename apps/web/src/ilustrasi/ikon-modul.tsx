/** Empat ikon modul line-art 48×48 buatan sendiri (design-brief 7.2). Garis 2 px, satu aksen warna modul. */
export type ModulId = 'cekin' | 'ramein' | 'catetin' | 'siapin';

const GARIS = {
  fill: 'none',
  stroke: 'var(--art-line)',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

export function IkonModul({ modul, ukuran = 48 }: { modul: ModulId; ukuran?: number }) {
  const aksen = `var(--m-${modul})`;
  return (
    <svg
      viewBox="0 0 48 48"
      width={ukuran}
      height={ukuran}
      aria-hidden="true"
      focusable="false"
      className="ikon-modul"
    >
      {modul === 'cekin' && (
        <g {...GARIS}>
          <rect x="9" y="7" width="26" height="34" rx="4" />
          <path d="M17 7v-2h10v2M15 17h14M15 23h8" />
          <circle cx="31" cy="30" r="7" fill="var(--surface)" stroke={aksen} />
          <path d="m36 35 6 6" stroke={aksen} />
        </g>
      )}
      {modul === 'ramein' && (
        <g {...GARIS}>
          <path d="M8 19h8l14-9v28l-14-9H8z" />
          <path d="M16 19v14" />
          <path d="M35 17c2 4 2 10 0 14M39 13c4 7 4 15 0 22M43 21v6" stroke={aksen} />
        </g>
      )}
      {modul === 'catetin' && (
        <g {...GARIS}>
          <path d="M24 12c-4-3-10-3-16-1v26c6-2 12-2 16 1 4-3 10-3 16-1V11c-6-2-12-2-16 1zM24 12v26" />
          <circle cx="32" cy="24" r="5" fill="var(--surface)" stroke={aksen} />
          <path d="M32 22v4" stroke={aksen} />
        </g>
      )}
      {modul === 'siapin' && (
        <g {...GARIS}>
          <path d="M6 14a3 3 0 0 1 3-3h10l4 5h16a3 3 0 0 1 3 3v19a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" />
          <circle cx="24" cy="28" r="7" fill="var(--surface)" stroke={aksen} />
          <path d="m20.5 28 2.5 2.5 4.5-5" stroke={aksen} />
        </g>
      )}
    </svg>
  );
}
