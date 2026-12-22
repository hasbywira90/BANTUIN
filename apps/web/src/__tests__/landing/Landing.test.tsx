import { render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createMemoryRouter, RouterProvider } from 'react-router';
import AlurCara from '../../ilustrasi/AlurCara.js';
import { Landing } from '../../routes/landing/Landing.js';

function tiruMatchMedia(reduce: boolean) {
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: reduce && q.includes('prefers-reduced-motion'),
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

const renderLanding = () =>
  render(<RouterProvider router={createMemoryRouter([{ path: '/', element: <Landing /> }])} />);

afterEach(() => vi.unstubAllGlobals());

describe('Landing', () => {
  it('CTA Coba BANTUIN membuka /app dari kepala, hero, dan CTA akhir (LAN-03)', () => {
    tiruMatchMedia(true);
    renderLanding();
    const tautan = screen.getAllByRole('link', { name: 'Coba BANTUIN' });
    expect(tautan.length).toBeGreaterThanOrEqual(3);
    for (const a of tautan) expect(a).toHaveAttribute('href', '/app');
  });

  it('memperkenalkan empat modul dan menyertakan sumber untuk setiap angka (LAN-01, LAN-02)', () => {
    tiruMatchMedia(true);
    renderLanding();
    const modul = screen.getByRole('region', { name: /satu teman/i });
    for (const nama of ['Cekin', 'Catetin', 'Ramein', 'Siapin']) {
      expect(within(modul).getByRole('link', { name: new RegExp(nama) })).toBeInTheDocument();
    }
    expect(screen.getByText(/DSInnovate, 2023/)).toBeInTheDocument();
    expect(screen.getByText(/Apindo, 2023/)).toBeInTheDocument();
    expect(screen.getByText(/Menteri UMKM, Juli 2026/)).toBeInTheDocument();
  });

  it('Tanya jawab berisi 6 pertanyaan dalam <details>', () => {
    tiruMatchMedia(true);
    const { container } = renderLanding();
    expect(container.querySelectorAll('.akordeon details')).toHaveLength(6);
  });

  it('dengan gerak dikurangi Lenis tidak dipasang (LAN-07, ADR-016)', () => {
    tiruMatchMedia(true);
    renderLanding();
    expect(document.documentElement.classList.contains('lenis')).toBe(false);
  });

  it('identitas yang belum diisi tampil sebagai penanda, bukan tautan palsu (LAN-04)', () => {
    tiruMatchMedia(true);
    renderLanding();
    expect(screen.queryByRole('link', { name: 'GitHub' })).not.toBeInTheDocument();
    expect(screen.getByText(/\[ISI URL GitHub\]/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Tonton demo/ })).toBeDisabled();
  });
});

describe('AlurCara', () => {
  it('menampilkan keempat langkah dalam <ol> berurutan', () => {
    tiruMatchMedia(true);
    const { container } = render(<AlurCara />);
    const baris = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(baris).toHaveLength(4);
    expect(container.querySelector('section')).toHaveAttribute('data-tampil');
    expect(screen.getByText('Cek kondisi usaha')).toBeInTheDocument();
    expect(screen.getByText('Siapkan berkas')).toBeInTheDocument();
  });
});
