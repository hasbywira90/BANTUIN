/** Pekerjaan landing yang ditunda sampai cat pertama selesai. */
import { useEffect, useState } from 'react';

/** Menjalankan `kerja` saat browser luang dan mengembalikan pembatalnya. */
function saatLuang(kerja: () => void): () => void {
  if (typeof requestIdleCallback === 'undefined') {
    const t = setTimeout(kerja, 300);
    return () => clearTimeout(t);
  }
  const id = requestIdleCallback(kerja, { timeout: 1500 });
  return () => cancelIdleCallback(id);
}

/** Menunda render sampai setelah muat awal (LCP) agar ilustrasi tidak bersaing dengan judul hero. */
export function useSetelahMuat(): boolean {
  const [siap, setSiap] = useState(false);
  useEffect(() => saatLuang(() => setSiap(true)), []);
  return siap;
}

/** Bagian yang masih dilewati browser. Sama dengan pemilih `content-visibility` di landing.css. */
const BELUM_DITATA = '.demo-bagian ~ :not([data-tertata]), .footer-landing:not([data-tertata])';

/** Menata semua bagian yang masih menunggu, supaya jarak gulir ke salah satunya tepat. */
export function tataSemua() {
  document.querySelectorAll(BELUM_DITATA).forEach((b) => b.setAttribute('data-tertata', ''));
}

/**
 * Menata bagian di bawah demo satu per satu saat browser luang. Sebelum gilirannya, bagian itu
 * setinggi perkiraan dan dilewati browser, supaya hero tidak menunggu seluruh halaman.
 */
export function useTataBertahap() {
  useEffect(() => {
    let batal = () => {};
    const lanjut = () => {
      const bagian = document.querySelector(BELUM_DITATA);
      if (!bagian) return;
      bagian.setAttribute('data-tertata', '');
      batal = saatLuang(lanjut);
    };
    batal = saatLuang(lanjut);
    return () => batal();
  }, []);
}
