/**
 * Identitas tim dan tautan karya (LAN-04). Satu tempat untuk diisi.
 * Tautan yang belum terisi (null atau penanda `[ISI`) tidak dirender sebagai tautan.
 */
export const IDENTITAS = {
  tim: 'PastiMenang',
  sekolah: 'SMKN 4 Bandung',
  github: 'https://github.com/hasbywira90/BANTUIN',
  /** URL video YouTube demo; `null` = belum ada, tombol dan tautannya tidak ditampilkan. */
  video: null as string | null,
} as const;

export const adaTautan = (url: string | null): url is string => !!url && /^https:\/\//.test(url);
