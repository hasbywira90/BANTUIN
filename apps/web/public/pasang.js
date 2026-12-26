/**
 * Plugin tombol "Kelola usaha" untuk landing page UMKM (UMU-12, ADR-024).
 *
 *   <script src="https://alamat-bantuin/pasang.js" defer></script>
 *
 * Berjalan di situs milik orang lain: tidak mengirim data, tidak membaca isi halaman selain
 * menunya, dan tidak mengubah apa pun untuk pengunjung. Tombol muncul di browser pemilik setelah ia
 * membuka landing page dengan `#kelola-usaha`; `#sembunyikan-usaha` menyembunyikannya lagi.
 * Bila navbar tidak dikenali, tunjuk sendiri: `data-navbar=".menu-atas"` pada tag skripnya.
 */
(() => {
  if (window.__bantuinPasang) return;
  const skrip = document.currentScript || document.querySelector('script[src*="/pasang.js"]');
  if (!skrip) return;
  window.__bantuinPasang = true;

  const ALAMAT = new URL('/app', skrip.src).href;
  const NAVBAR = skrip.getAttribute('data-navbar');
  const KUNCI = 'bantuin-pemilik';
  const BUKAN_MENU =
    'footer, main, article, aside, [class*="breadcrumb" i], [aria-label*="breadcrumb" i], [class*="pagination" i]';

  let pemilik = false;
  let melayang = null;
  let jadwal = 0;
  let sisaTunggu = 20;
  const pengamat = new MutationObserver(() => {
    clearTimeout(jadwal);
    jadwal = setTimeout(perbarui, 150);
  });

  /** Tanda di alamat disimpan lalu dibuang, supaya tidak ikut terbagikan ke pengunjung. */
  function bacaTanda() {
    const tanda = /^#\/?(kelola|sembunyikan)-usaha\/?$/.exec(location.hash);
    try {
      if (tanda) localStorage.setItem(KUNCI, tanda[1] === 'kelola' ? '1' : '');
      pemilik = localStorage.getItem(KUNCI) === '1';
    } catch {
      // Penyimpanan diblokir: tombol tetap muncul untuk kunjungan ini.
      if (tanda) pemilik = tanda[1] === 'kelola';
    }
    if (tanda) history.replaceState(history.state, '', location.pathname + location.search);
  }

  /** Penanda halaman aktif dan submenu tidak ikut disalin. */
  const kelas = (el) =>
    [...el.classList]
      .filter((k) => !/active|current|aktif|selected|has-child|sub-?menu|dropdown/i.test(k))
      .join(' ');

  /** Salinan kosong yang ikut gaya menu, termasuk penanda gaya per komponen dari Vue dan Astro. */
  function tiru(el) {
    const salinan = document.createElement(el.tagName);
    if (kelas(el)) salinan.className = kelas(el);
    if (el.hasAttribute('style')) {
      salinan.style.cssText = el.style.cssText;
      // Sisa animasi masuk bisa membuat salinannya tidak kelihatan.
      salinan.style.opacity = salinan.style.transform = '';
    }
    for (const { name, value } of el.attributes) {
      if (/^data-(v-|astro-cid)/.test(name)) salinan.setAttribute(name, value);
    }
    return salinan;
  }

  function jadikanTombol(a) {
    a.href = ALAMAT;
    a.textContent = 'Kelola usaha';
    a.setAttribute('data-bantuin', '');
    return a;
  }

  /** Kumpulan tautan yang sejajar di dalam `akar`: wadahnya, dan butir (mis. `li`) tiap tautan. */
  function kumpulan(akar) {
    const tautan = [...akar.querySelectorAll('a[href]')].filter(
      (a) => !a.hasAttribute('data-bantuin') && a.textContent.trim() && !a.closest('li li'),
    );
    const hasil = new Map();
    for (const a of tautan) {
      let butir = a;
      while (
        butir.parentElement !== akar &&
        tautan.every((lain) => lain === a || !butir.parentElement.contains(lain))
      ) {
        butir = butir.parentElement;
      }
      const wadah = butir.parentElement;
      hasil.set(wadah, [...(hasil.get(wadah) || []), { butir, a }]);
    }
    return [...hasil].map(([wadah, isi]) => ({ wadah, isi }));
  }

  /** Menu utama, bisa lebih dari satu karena menu laptop dan menu HP sering dibuat terpisah. */
  function cariMenu() {
    const pilih = (penunjuk, minimal, boleh) => {
      const semua = [...document.querySelectorAll(penunjuk)].filter(boleh).flatMap(kumpulan);
      const terbanyak = Math.max(0, ...semua.map((k) => k.isi.length));
      const cocok = semua.filter((k) => k.isi.length >= Math.max(minimal, terbanyak - 1));
      // Wadah luar berisi logo dan tombol ajakan bukan menu bila di dalamnya ada menu lain.
      return cocok.filter(
        (k) => !cocok.some((l) => l.wadah !== k.wadah && k.wadah.contains(l.wadah)),
      );
    };
    if (NAVBAR) {
      try {
        return pilih(NAVBAR, 1, () => true);
      } catch {
        console.warn('BANTUIN: data-navbar tidak dikenali.');
      }
    }
    const diLuarIsi = (el) => !el.closest(BUKAN_MENU);
    const menu = pilih('nav, [role="navigation"]', 2, diLuarIsi);
    return menu.length ? menu : pilih('header', 2, diLuarIsi);
  }

  /**
   * React menandai elemen yang sudah dikenalinya. Bila halaman dari server disisipi sebelum itu,
   * React menganggapnya rusak dan menggambar ulang seluruh halaman.
   */
  function sudahSiap({ wadah }) {
    const bertanda = (el, awalan) => Object.keys(el).some((k) => k.startsWith(awalan));
    if (bertanda(wadah, '__reactFiber$')) return true;
    for (let el = wadah; el; el = el.parentNode) {
      if (bertanda(el, '__reactContainer$')) return false;
    }
    return true;
  }

  /** Disisipkan setelah tautan biasa terakhir, dengan gaya tautan itu, bukan gaya tombol ajakan. */
  function sisipkan({ wadah, isi }) {
    if (wadah.querySelector('[data-bantuin]')) return;
    const jumlah = {};
    for (const { a } of isi) jumlah[kelas(a)] = (jumlah[kelas(a)] || 0) + 1;
    const terbanyak = Math.max(...Object.values(jumlah));
    const contoh = isi.filter(({ a }) => jumlah[kelas(a)] === terbanyak).pop();
    let baru = jadikanTombol(tiru(contoh.a));
    for (let el = contoh.a; el !== contoh.butir;) {
      el = el.parentElement;
      const bungkus = tiru(el);
      bungkus.append(baru);
      baru = bungkus;
    }
    baru.setAttribute('data-bantuin-butir', '');
    contoh.butir.after(baru);
  }

  function terlihat(el) {
    const kotak = el.getBoundingClientRect();
    return (
      kotak.width > 0 &&
      kotak.right > 0 &&
      kotak.left < innerWidth &&
      getComputedStyle(el).visibility !== 'hidden'
    );
  }

  /** Jalan cadangan: navbar tidak ditemukan, atau disembunyikan di layar kecil. */
  function aturMelayang() {
    const perlu = ![...document.querySelectorAll('[data-bantuin]')].some(
      (el) => el !== melayang && terlihat(el),
    );
    if (!perlu) {
      if (melayang) melayang.remove();
      melayang = null;
    } else if (!melayang || !melayang.isConnected) {
      melayang = jadikanTombol(document.createElement('a'));
      melayang.style.cssText =
        'position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:2147483000;' +
        'display:flex;align-items:center;min-height:44px;padding:0 18px;border-radius:999px;' +
        'background:#1f5c4a;color:#fff;font:600 15px/1.2 system-ui,sans-serif;text-decoration:none;' +
        'box-shadow:0 4px 16px rgb(0 0 0/.25)';
      document.body.append(melayang);
    }
  }

  function perbarui() {
    if (!pemilik) {
      pengamat.disconnect();
      clearTimeout(jadwal);
      document.querySelectorAll('[data-bantuin-butir]').forEach((el) => el.remove());
      if (melayang) melayang.remove();
      melayang = null;
      return;
    }
    const menu = cariMenu();
    if (!menu.every(sudahSiap) && sisaTunggu-- > 0) {
      clearTimeout(jadwal);
      jadwal = setTimeout(perbarui, 150);
      return;
    }
    menu.forEach(sisipkan);
    aturMelayang();
    // React, Next.js, dan Vue bisa menggambar ulang navbar setelah tombol disisipkan.
    pengamat.observe(document.body, { childList: true, subtree: true });
  }

  function mulai() {
    bacaTanda();
    // Tanpa tanda pemilik, halaman tidak disentuh sama sekali.
    if (pemilik) perbarui();
    addEventListener('hashchange', () => {
      bacaTanda();
      perbarui();
    });
    addEventListener('resize', () => pemilik && aturMelayang());
  }

  // Setelah halaman selesai dimuat, supaya tidak mengganggu React atau Vue yang baru menyala.
  if (document.readyState === 'complete') mulai();
  else addEventListener('load', () => setTimeout(mulai, 300), { once: true });
})();
