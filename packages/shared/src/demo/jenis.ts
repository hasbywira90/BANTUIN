/** Bentuk satu contoh demo: masukan contoh dan respons tersimpan (API.md 6, ADR-010, ADR-015). */
export interface ContohDemo<Masukan, Respons> {
  masukan: Masukan;
  respons: Respons;
}
