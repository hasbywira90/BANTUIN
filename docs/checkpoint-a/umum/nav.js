/* global document, window */
// Lapisan untuk uji pada build tanpa mengubah komponen React. Rute tetap milik NavLink.
document.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.pointerType === 'mouse') return;
  const tab = event.target.closest('.nav-utama .nav-item');
  if (!tab) return;
  tab.dataset.tekan = '';
  tab.setPointerCapture(event.pointerId);
  tab.addEventListener('lostpointercapture', () => delete tab.dataset.tekan, { once: true });
});

// Jaga bilah input dan tab di atas bagian layar yang tertutup papan ketik.
// Abaikan pembesaran cubit. Saat layout ikut mengecil selisihnya sudah nol.
const layar = window.visualViewport;
if (layar) {
  function sesuaikan() {
    const selisih = window.innerHeight - layar.height - layar.offsetTop;
    const tertutup = layar.scale === 1 ? Math.max(0, Math.round(selisih)) : 0;
    document.documentElement.style.setProperty('--tertutup', tertutup + 'px');
  }
  layar.addEventListener('resize', sesuaikan);
  layar.addEventListener('scroll', sesuaikan);
  sesuaikan();
}
