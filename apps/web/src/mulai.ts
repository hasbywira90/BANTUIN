/**
 * Titik masuk kecil. React (`main.tsx`) dan halaman yang dibuka diunduh bersamaan. Tanpa ini,
 * halaman baru mulai diunduh setelah React selesai dimuat, dan jaringan lambat menunggu dua kali.
 * Rute yang tidak terdaftar tetap dibuka oleh router, hanya tanpa unduhan awal.
 */
import './styles/base.css';
import './components/umum/umum.css';
import './components/cilin/cilin.css';
import './components/cekin/cekin.css';
import './app/shell.css';
// Dipakai bagian bawah landing dan Beranda. Di sini supaya gambar pertama tidak menunggu satu berkas lagi.
import './ilustrasi/ilustrasi.css';

const HALAMAN: Record<string, () => Promise<unknown>> = {
  '/': () => import('./routes/landing/Landing.js'),
  '/app': () =>
    Promise.all([import('./routes/beranda/Beranda.js'), import('./routes/beranda/ringkasan.js')]),
  '/app/catetin': () =>
    Promise.all([import('./routes/catetin/Catetin.js'), import('./routes/catetin/CatatChat.js')]),
  '/app/cekin': () =>
    Promise.all([import('./routes/cekin/Cekin.js'), import('./routes/cekin/muat.js')]),
  '/app/ramein': () => import('./routes/ramein/Ramein.js'),
  '/app/siapin': () =>
    Promise.all([import('./routes/siapin/Siapin.js'), import('./routes/siapin/DaftarTujuan.js')]),
  '/app/cilin': () => import('./routes/cilin/ChatCilin.js'),
};

const alamat = location.pathname.replace(/(.)\/$/, '$1');
// Unduhan yang gagal ditangani ErrorBoundary rute, karena router memanggil impor yang sama.
if (/^\/app(\/|$)/.test(alamat)) import('./app/Shell.js').catch(() => {});
HALAMAN[alamat]?.().catch(() => {});
void import('./main.js');
