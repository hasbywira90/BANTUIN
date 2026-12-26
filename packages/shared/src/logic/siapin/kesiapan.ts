// Terpisah dari `kb.ts` supaya demo landing tidak ikut memuat zod dan basis pengetahuan.

/** Persentase kesiapan: dokumen berstatus `siap` dibanding semua dokumen tujuan, dibulatkan. */
export function persenKesiapan(
  dokumenIds: readonly string[],
  status: Readonly<Record<string, 'belum' | 'diurus' | 'siap' | undefined>>,
): number {
  if (dokumenIds.length === 0) return 0;
  const siap = dokumenIds.filter((id) => status[id] === 'siap').length;
  return Math.round((siap / dokumenIds.length) * 100);
}
