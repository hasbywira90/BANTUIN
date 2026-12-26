/** Kode tombol "Kelola usaha" untuk landing page UMKM (UMU-12, ADR-019). */
export const TANDA_TAMPIL = '#kelola-usaha';
export const TANDA_SEMBUNYI = '#sembunyikan-usaha';

/**
 * Berdiri sendiri: tidak memuat berkas dari BANTUIN dan tidak membawa data usaha. Menyembunyikan
 * tombol hanya soal kerapian, bukan pengaman; datanya memang tidak pernah ada di landing page.
 * `style` sebaris dipakai karena `hidden` kalah oleh gaya navbar seperti `nav a { display: flex }`.
 */
export function kodeTombol(asal: string): string {
  const alamat = new URL('/app', asal).href;
  return `<!-- Tombol BANTUIN: hanya tampil di HP pemilik usaha -->
<a href="${alamat}" data-bantuin style="display: none">Kelola usaha</a>
<script>
  (function () {
    var tombol = document.querySelectorAll('[data-bantuin]');
    var kunci = 'bantuin-pemilik';
    function periksa() {
      var tanda = location.hash;
      var tampil = tanda === '${TANDA_TAMPIL}';
      var diatur = tampil || tanda === '${TANDA_SEMBUNYI}';
      try {
        if (diatur) localStorage.setItem(kunci, tampil ? '1' : '');
        else tampil = localStorage.getItem(kunci) === '1';
      } catch (e) {}
      if (diatur) history.replaceState(null, '', location.pathname + location.search);
      tombol.forEach(function (a) {
        a.style.display = tampil ? '' : 'none';
      });
    }
    periksa();
    window.addEventListener('hashchange', periksa);
  })();
</script>`;
}
