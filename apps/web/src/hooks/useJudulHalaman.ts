import { useMatches, type UIMatch } from 'react-router';

/** Nama halaman aktif dari `handle.judul` di router, untuk judul tab dan pengumuman pindah tab. */
export function useJudulHalaman(): string {
  const { handle, params } = useMatches().at(-1) as UIMatch<
    unknown,
    { judul?: string } | undefined
  >;
  return [handle?.judul, params.tujuan?.toUpperCase()].filter(Boolean).join(' ');
}
