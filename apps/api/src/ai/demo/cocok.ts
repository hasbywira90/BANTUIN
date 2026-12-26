/** Utilitas pencocokan masukan demo (lintas modul). */

/** Huruf kecil, spasi dirapikan, tanda baca di ujung dibuang. */
export const normalTeks = (s: string) =>
  s
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!?]+$/, '');

/** Kesamaan nilai JSON tanpa peduli urutan kunci objek. */
export function samaJson(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((v, i) => samaJson(v, b[i]));
  }
  const ka = Object.keys(a as object).filter(
    (k) => (a as Record<string, unknown>)[k] !== undefined,
  );
  const kb = Object.keys(b as object).filter(
    (k) => (b as Record<string, unknown>)[k] !== undefined,
  );
  return (
    ka.length === kb.length &&
    ka.every((k) => samaJson((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
  );
}

/** Salinan dalam agar respons demo tidak pernah mengubah fixture bersama. */
export const salin = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
