/**
 * Identitas tim dan tautan karya (LAN-04). Satu tempat untuk diisi.
 * Penanda `[ISI` harus diganti tim sebelum rilis; tautan yang belum terisi tidak dirender sebagai tautan.
 */
export const IDENTITAS = {
  tim: '[ISI nama tim]',
  sekolah: '[ISI nama sekolah]',
  github: '[ISI URL GitHub]',
  /** URL video YouTube demo; `null` = belum ada (tombol Tonton demo nonaktif). */
  video: null as string | null,
} as const;

export const adaTautan = (url: string | null): url is string => !!url && /^https:\/\//.test(url);
