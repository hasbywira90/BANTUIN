/**
 * Anggaran harian permintaan AI (API.md 4): hitungan di memori, reset 00.00 WIB.
 * Hilang saat server dimulai ulang; diterima untuk skala lomba (ADR-002).
 */
const FORMAT_TANGGAL_WIB = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Jakarta',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export class AnggaranHarian {
  private hari = '';
  private terpakai = 0;

  constructor(
    private readonly batas: number,
    private readonly sekarang: () => number = Date.now,
  ) {}

  /** Memakai satu jatah. `false` bila jatah hari ini habis. */
  pakai(): boolean {
    const hariIni = FORMAT_TANGGAL_WIB.format(this.sekarang());
    if (hariIni !== this.hari) {
      this.hari = hariIni;
      this.terpakai = 0;
    }
    if (this.terpakai >= this.batas) return false;
    this.terpakai += 1;
    return true;
  }
}
