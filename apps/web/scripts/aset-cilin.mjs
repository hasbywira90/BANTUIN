/**
 * Membuat aset maskot Cilin (DESIGN 2.2) dari satu sumber agar keempat ekspresi konsisten:
 * - src/aset/cilin/cilin-{senang,berpikir,berhasil,ragu}.svg (viewBox 0 0 140 140)
 * - public/ikon/*.png untuk PWA (dirender dengan Chromium Playwright)
 *
 * Jalankan: `npm run aset -w @bantuin/web` (butuh `npx playwright install chromium`).
 * Gambar ini karya orisinal tim; ubah bentuknya di sini, bukan di berkas SVG hasil.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const W = {
  cokelat: '#C98A4B',
  cokelatTua: '#A56B33',
  krem: '#FFF1DC',
  merahMuda: '#F2B8A2',
  tinta: '#3A2616',
  syal: '#F28C28',
  syalTua: '#D46E10',
  bintang: '#F6C343',
  mulut: '#9B2C20',
  latarIkon: '#FFF7EA',
};

const garis = `stroke="${W.tinta}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;

const telinga = (luar, dalam) => `
  <path d="M40 46 Q27 24 27 4 Q46 13 62 27 Z" fill="${luar}" ${garis}/>
  <path d="M43 39 Q35 25 34 13 Q45 20 54 29 Z" fill="${dalam}"/>`;

function badan() {
  return `
  <ellipse cx="70" cy="134" rx="35" ry="27" fill="${W.cokelatTua}" ${garis}/>
  <ellipse cx="70" cy="137" rx="17" ry="15" fill="${W.krem}"/>
  ${telinga(W.cokelat, W.merahMuda)}
  <g transform="translate(140 0) scale(-1 1)">${telinga(W.cokelat, W.merahMuda)}</g>
  <circle cx="70" cy="60" r="38" fill="${W.cokelat}" ${garis}/>
  <circle cx="60" cy="33" r="1.9" fill="#fff"/>
  <circle cx="70" cy="29" r="1.9" fill="#fff"/>
  <circle cx="80" cy="33" r="1.9" fill="#fff"/>
  <circle cx="70" cy="38" r="1.6" fill="#fff"/>
  <ellipse cx="70" cy="77" rx="25" ry="19" fill="${W.krem}"/>
  <circle cx="45" cy="73" r="5" fill="${W.merahMuda}"/>
  <circle cx="95" cy="73" r="5" fill="${W.merahMuda}"/>`;
}

const mataBulat = (dx = 0, dy = 0) =>
  [56, 84]
    .map(
      (x) => `
  <circle cx="${x}" cy="60" r="7.5" fill="#fff" stroke="${W.tinta}" stroke-width="2"/>
  <circle cx="${x + dx}" cy="${60 + dy}" r="4.2" fill="${W.tinta}"/>
  <circle cx="${x + dx + 1.5}" cy="${60 + dy - 1.6}" r="1.4" fill="#fff"/>`,
    )
    .join('');

const hidung = `<ellipse cx="70" cy="72" rx="4.8" ry="3.4" fill="${W.tinta}"/>`;

const syal = `
  <path d="M38 98 Q70 110 102 98 L103 109 Q70 121 37 109 Z" fill="${W.syal}" stroke="${W.syalTua}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M86 106 L102 104 L110 128 L96 132 Z" fill="${W.syal}" stroke="${W.syalTua}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M99 113 L104 112 M101 120 L106 119" stroke="${W.syalTua}" stroke-width="1.6" stroke-linecap="round"/>`;

function bintang(cx, cy, r) {
  const titik = Array.from({ length: 10 }, (_, i) => {
    const sudut = (Math.PI / 5) * i - Math.PI / 2;
    const jari = i % 2 === 0 ? r : r * 0.45;
    return `${(cx + jari * Math.cos(sudut)).toFixed(1)},${(cy + jari * Math.sin(sudut)).toFixed(1)}`;
  });
  return `<polygon points="${titik.join(' ')}" fill="${W.bintang}" stroke="${W.tinta}" stroke-width="2" stroke-linejoin="round"/>`;
}

const EKSPRESI = {
  senang: {
    judul: 'Cilin tersenyum',
    wajah: `${mataBulat()}${hidung}
  <path d="M61 81 Q70 90 79 81" fill="none" ${garis}/>`,
  },
  berpikir: {
    judul: 'Cilin sedang berpikir',
    wajah: `${mataBulat(1.5, -2.5)}${hidung}
  <circle cx="70" cy="84" r="3.2" fill="none" stroke="${W.tinta}" stroke-width="2.2"/>
  <circle cx="111" cy="30" r="3" fill="#fff" stroke="${W.tinta}" stroke-width="2"/>
  <circle cx="122" cy="15" r="6" fill="#fff" stroke="${W.tinta}" stroke-width="2"/>`,
  },
  berhasil: {
    judul: 'Cilin gembira, berhasil',
    wajah: `
  <path d="M49 63 Q56 54 63 63" fill="none" ${garis}/>
  <path d="M77 63 Q84 54 91 63" fill="none" ${garis}/>${hidung}
  <path d="M60 80 Q70 97 80 80 Z" fill="${W.mulut}" ${garis}/>
  <ellipse cx="70" cy="88.5" rx="5" ry="3" fill="${W.merahMuda}"/>
  ${bintang(118, 18, 12)}`,
  },
  ragu: {
    judul: 'Cilin ragu',
    wajah: `
  <path d="M47 49 L63 54" ${garis} fill="none"/>
  <path d="M93 49 L77 54" ${garis} fill="none"/>${mataBulat()}${hidung}
  <path d="M60 84 Q65 80 70 84 Q75 88 80 84" fill="none" ${garis}/>
  <path d="M115 16 Q115 7 123 7 Q131 7 131 15 Q131 20 125 22 Q123 23 123 28" fill="none" stroke="${W.syal}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="123" cy="35" r="2.6" fill="${W.syal}"/>`,
  },
};

export function svgCilin(nama) {
  const e = EKSPRESI[nama];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140" role="img">
<title>${e.judul}</title>${badan()}${e.wajah}${syal}
</svg>
`;
}

const akar = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));

mkdirSync(akar('src/aset/cilin'), { recursive: true });
for (const nama of Object.keys(EKSPRESI)) {
  writeFileSync(akar(`src/aset/cilin/cilin-${nama}.svg`), svgCilin(nama));
}
console.log('SVG Cilin dibuat.');

/** Ikon PWA: Cilin senang di atas latar krem; versi maskable diberi zona aman 20%. */
const IKON = [
  { berkas: 'ikon-192.png', ukuran: 192, isi: 0.86 },
  { berkas: 'ikon-512.png', ukuran: 512, isi: 0.86 },
  { berkas: 'ikon-maskable-512.png', ukuran: 512, isi: 0.62 },
  { berkas: 'apple-touch-icon.png', ukuran: 180, isi: 0.8 },
];

const { chromium } = await import('@playwright/test');
const browser = await chromium.launch();
const halaman = await browser.newPage();
mkdirSync(akar('public/ikon'), { recursive: true });
for (const { berkas, ukuran, isi } of IKON) {
  await halaman.setViewportSize({ width: ukuran, height: ukuran });
  const sisi = Math.round(ukuran * isi);
  await halaman.setContent(
    `<body style="margin:0;width:${ukuran}px;height:${ukuran}px;display:grid;place-items:center;background:${W.latarIkon};overflow:hidden">
      <div style="width:${sisi}px;height:${sisi}px">${svgCilin('senang').replace('<svg ', '<svg width="100%" height="100%" ')}</div></body>`,
  );
  await halaman.screenshot({ path: akar(`public/ikon/${berkas}`) });
}
await browser.close();
writeFileSync(akar('public/favicon.svg'), svgCilin('senang'));
console.log('Ikon PWA dibuat.');
