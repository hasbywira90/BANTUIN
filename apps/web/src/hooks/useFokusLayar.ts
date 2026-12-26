import { useLayoutEffect, useRef } from 'react';

/**
 * Layar berganti tanpa memuat ulang dokumen: mulai dari atas dan fokus pindah ke judulnya, supaya
 * pembaca layar membacakannya dan Tab berlanjut dari sana. Tampilan pertama dibiarkan.
 * `maju` diisi untuk pindah rute: `true` lewat tautan, `false` saat dibuka atau Kembali/Maju.
 */
export function useFokusLayar(layar: string, maju?: boolean) {
  const lalu = useRef(maju ? null : layar);
  useLayoutEffect(() => {
    if (lalu.current === layar) return;
    lalu.current = layar;
    const konten = document.getElementById('konten');
    // Kontrol yang ditekan masih ada (tab Catetin): jangan rebut fokusnya. Safari tidak memberi fokus
    // ke tombol yang diketuk, melainkan ke `#konten`, jadi pembungkusnya sendiri tidak dihitung.
    const aktif = document.activeElement;
    if (aktif !== konten && konten?.contains(aktif)) return;
    // Saat Kembali/Maju, browser memulihkan posisi gulirnya sendiri.
    if (maju !== false) window.scrollTo(0, 0);
    const judul = document.querySelector<HTMLElement>('h1') ?? konten;
    if (!judul) return;
    judul.tabIndex = -1;
    judul.focus({ preventScroll: true });
  }, [layar, maju]);
}
