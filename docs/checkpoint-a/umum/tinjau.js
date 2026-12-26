/* global document */
const contoh = document.querySelector('iframe');
const pilihan = document.querySelector('form');

function bandingkan() {
  const { mode, ukuran } = pilihan.elements;
  contoh.style.width = ukuran.value + 'px';
  contoh.contentDocument?.documentElement?.classList.toggle('sebelum', mode.value === 'sebelum');
}

pilihan.addEventListener('change', bandingkan);
contoh.addEventListener('load', bandingkan);
bandingkan();
