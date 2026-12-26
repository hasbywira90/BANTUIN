import { fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PasangTombol } from '../../components/pengaturan/PasangTombol.js';
import { kodeTombol } from '../../components/pengaturan/kode-tombol.js';
import { renderDiRute } from '../bantu.js';

/** Menempel kode ke halaman seperti pembuat landing page, lalu menjalankan skripnya. */
function pasang(hash: string) {
  window.history.replaceState(null, '', `/${hash}`);
  document.body.innerHTML = `<nav>${kodeTombol('https://bantuin.example')}</nav>`;
  const skrip = document.createElement('script');
  skrip.textContent = document.querySelector('nav script')!.textContent;
  document.body.append(skrip);
  return document.querySelector<HTMLAnchorElement>('nav a')!;
}

describe('kode tombol landing page', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    document.body.innerHTML = '';
    window.history.replaceState(null, '', '/');
  });

  it('pengunjung tidak melihat tombol', () => {
    expect(pasang('').style.display).toBe('none');
    expect(pasang('#menu').style.display).toBe('none');
    expect(window.location.hash).toBe('#menu');
  });

  it('pemilik melihat tombol setelah membuka link khusus, juga di kunjungan berikutnya', () => {
    const tombol = pasang('#kelola-usaha');
    expect(tombol.style.display).toBe('');
    expect(tombol.href).toBe('https://bantuin.example/app');
    // Tanda dibuang dari alamat supaya tidak ikut terbagikan ke pengunjung.
    expect(window.location.hash).toBe('');
    expect(pasang('').style.display).toBe('');
  });

  it('tombol bisa disembunyikan lagi', () => {
    pasang('#kelola-usaha');
    expect(pasang('#sembunyikan-usaha').style.display).toBe('none');
    expect(pasang('').style.display).toBe('none');
  });

  it('penyimpanan diblokir: halaman tidak rusak dan tombol tetap muncul untuk kunjungan itu', () => {
    const blokir = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('diblokir');
    });
    expect(pasang('#kelola-usaha').style.display).toBe('');
    blokir.mockRestore();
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
