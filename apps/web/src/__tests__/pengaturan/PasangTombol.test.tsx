import { readFileSync } from 'node:fs';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PasangTombol } from '../../components/pengaturan/PasangTombol.js';
import {
  TANDA_SEMBUNYI,
  TANDA_TAMPIL,
  kodeTombol,
} from '../../components/pengaturan/kode-tombol.js';
import { renderDiRute } from '../bantu.js';

const PLUGIN = readFileSync('public/pasang.js', 'utf8');
let berhenti = new AbortController();

/** Membuka landing page karangan dan menjalankan plugin, seperti browser memuat satu baris kode. */
function buka(isi: string, hash = '', atribut = '') {
  tutup();
  window.history.replaceState(null, '', `/${hash}`);
  const kode = kodeTombol('https://bantuin.example').replace(' defer', ` defer ${atribut}`);
  document.body.innerHTML = isi + kode;
  const { signal } = (berhenti = new AbortController());
  const dengar = (jenis: string, fungsi: EventListener, opsi?: object) =>
    window.addEventListener(jenis, fungsi, { ...opsi, signal });
  new Function('addEventListener', PLUGIN)(dengar);
}

/** Mematikan plugin dari halaman sebelumnya, termasuk pengamatnya. Penanda pemilik tetap. */
function tutup() {
  const penanda = localStorage.getItem('bantuin-pemilik');
  gantiHash(TANDA_SEMBUNYI);
  if (penanda !== null) localStorage.setItem('bantuin-pemilik', penanda);
  berhenti.abort();
  delete (window as { __bantuinPasang?: true }).__bantuinPasang;
}

function gantiHash(hash: string) {
  window.history.replaceState(null, '', `/${hash}`);
  window.dispatchEvent(new Event('hashchange'));
}

const semua = () => [...document.querySelectorAll<HTMLAnchorElement>('[data-bantuin]')];
const teksMenu = (wadah: string) =>
  [...document.querySelectorAll(`${wadah} a`)].map((a) => a.textContent);

const NAV = `<nav><a href="/" class="logo">Toko</a>
  <ul><li class="butir aktif"><a class="tautan active" href="#a">Produk</a>
    <ul><li><a href="#a1">Kue</a></li><li><a href="#a2">Roti</a></li></ul></li>
  <li class="butir"><a class="tautan" href="#b">Kontak</a></li>
  <li class="butir"><a class="tombol" href="#c">Pesan</a></li></ul></nav>`;

describe('plugin tombol di landing page (pasang.js)', () => {
  beforeEach(() => {
    localStorage.clear();
    // jsdom tidak menata halaman; anggap semua elemen tampil di layar.
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 100, 40),
    );
  });
  afterEach(() => {
    tutup();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    window.history.replaceState(null, '', '/');
  });

  it('halaman pengunjung tidak disentuh sama sekali', () => {
    buka(NAV);
    expect(semua()).toHaveLength(0);
    expect(document.querySelector('nav')!.outerHTML).toBe(NAV);
    buka(NAV, '#menu');
    expect(semua()).toHaveLength(0);
    expect(window.location.hash).toBe('#menu');
  });

  it('pemilik mendapat tombol di menu, juga di kunjungan berikutnya', () => {
    buka(NAV, TANDA_TAMPIL);
    expect(semua()).toHaveLength(1);
    expect(semua()[0]!.href).toBe('https://bantuin.example/app');
    // Tanda dibuang dari alamat supaya tidak ikut terbagikan ke pengunjung.
    expect(window.location.hash).toBe('');
    buka(NAV);
    expect(semua()).toHaveLength(1);
  });

  it('mengikuti gaya menu: setelah tautan biasa terakhir, tanpa kelas halaman aktif', () => {
    buka(NAV, TANDA_TAMPIL);
    expect(teksMenu('nav > ul')).toEqual([
      'Produk',
      'Kue',
      'Roti',
      'Kontak',
      'Kelola usaha',
      'Pesan',
    ]);
    expect(semua()[0]!.className).toBe('tautan');
    expect(semua()[0]!.parentElement!.outerHTML).toMatch(/^<li class="butir"/);
  });

  it('mengenali menu tanpa daftar, menu HP yang terpisah, dan gaya komponen Vue', () => {
    buka(
      `<header><div class="logo"><a href="/">Toko</a></div>
        <nav id="laptop"><a data-v-1a2b href="#a">Produk</a><a data-v-1a2b href="#b">Kontak</a></nav>
        <nav id="hp"><div class="i"><a href="#a">Produk</a></div><div class="i"><a href="#b">Kontak</a></div></nav>
      </header>
      <main><nav><a href="#1">Bab 1</a><a href="#2">Bab 2</a><a href="#3">Bab 3</a></nav></main>
      <footer><nav><a href="#a">A</a><a href="#b">B</a><a href="#c">C</a></nav></footer>`,
      TANDA_TAMPIL,
    );
    expect(teksMenu('#laptop')).toEqual(['Produk', 'Kontak', 'Kelola usaha']);
    expect(teksMenu('#hp')).toEqual(['Produk', 'Kontak', 'Kelola usaha']);
    expect(document.querySelector('#laptop [data-bantuin]')).toHaveAttribute('data-v-1a2b');
    expect(document.querySelectorAll('#hp .i')).toHaveLength(3);
    expect(semua()).toHaveLength(2);
  });

  it('data-navbar menunjuk menu yang tidak dikenali', () => {
    buka(
      `<nav><a href="#x">X</a><a href="#y">Y</a></nav><div class="atas"><a href="#a">A</a></div>`,
      TANDA_TAMPIL,
      'data-navbar=".atas"',
    );
    expect(teksMenu('.atas')).toEqual(['A', 'Kelola usaha']);
    expect(semua()).toHaveLength(1);
  });

  it('tanpa navbar, tombol melayang jadi jalan cadangan', () => {
    buka('<h1>Toko</h1>', TANDA_TAMPIL);
    expect(semua()).toHaveLength(1);
    expect(semua()[0]!.style.position).toBe('fixed');
  });

  it('dipasang lagi bila React atau Vue menggambar ulang navbar', async () => {
    buka(NAV, TANDA_TAMPIL);
    document.querySelector('nav')!.outerHTML = NAV;
    expect(semua()).toHaveLength(0);
    await waitFor(() => expect(teksMenu('nav')).toContain('Kelola usaha'));
    expect(semua()).toHaveLength(1);
  });

  it('menunggu React mengenali navbar dari server sebelum menyisipkan tombol', async () => {
    Object.assign(document.body, { __reactContainer$uji: {} });
    buka(NAV, TANDA_TAMPIL);
    expect(semua()).toHaveLength(0);
    Object.assign(document.querySelector('nav > ul')!, { __reactFiber$uji: {} });
    await waitFor(() => expect(teksMenu('nav')).toContain('Kelola usaha'));
    delete (document.body as { __reactContainer$uji?: object }).__reactContainer$uji;
  });

  it('muncul dan bisa disembunyikan lagi tanpa memuat ulang halaman', () => {
    buka(NAV);
    gantiHash('#/kelola-usaha'); // Bentuk alamat setelah diubah router ber-hash.
    expect(semua()).toHaveLength(1);
    gantiHash(TANDA_SEMBUNYI);
    expect(document.querySelector('nav')!.outerHTML).toBe(NAV);
    buka(NAV);
    expect(semua()).toHaveLength(0);
  });

  it('penyimpanan diblokir: tombol tetap muncul untuk kunjungan itu', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('diblokir');
    });
    buka(NAV, TANDA_TAMPIL);
    expect(semua()).toHaveLength(1);
  });
});

describe('kartu Pasang di landing page', () => {
  it('menyalin kode berisi alamat BANTUIN yang sedang dibuka', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    renderDiRute(<PasangTombol />);
    fireEvent.click(screen.getByRole('button', { name: 'Lihat cara pasang' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Salin kode' }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(kodeTombol(window.location.origin)));
    vi.unstubAllGlobals();
  });
});
