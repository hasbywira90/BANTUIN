import { DEMO_PARSE, hitungTotalDariTeks } from '@bantuin/shared';
import { render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { AlurCara } from '../../ilustrasi/AlurCara.js';
import { Landing } from '../../routes/landing/Landing.js';
import { adaTautan } from '../../components/landing/identitas.js';
import { LandingLayout } from '../../components/landing/LandingLayout.js';
import { useGulirKe } from '../../hooks/useGulirLanding.js';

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

  it('hero membawa pesan utama dan tombol keduanya menuju Cara kerja (design-brief 5.1)', () => {
    tiruMatchMedia(true);
    const { container } = renderLanding();
    const hero = screen.getByRole('region', { name: 'Teman cerdik untuk usaha kecilmu.' });
    expect(within(hero).getByText('Untuk UMKM mikro di Indonesia')).toBeInTheDocument();
    expect(hero).toHaveTextContent(
      'Ceritakan usahamu ke Cilin. Cilin bantu catat untung-rugi, bikin konten promosi, dan siapkan berkas.',
    );
    const kedua = within(hero).getByRole('link', { name: 'Lihat cara kerja' });
    expect(kedua).toHaveAttribute('href', '#cara-kerja');
    expect(container.querySelector('#cara-kerja')).toBeInTheDocument();
  });

  it('gerobak es teh hanya gambar, dengan harga yang sama dengan contoh pertama di demo', () => {
    tiruMatchMedia(true);
    renderLanding();
    const jual = DEMO_PARSE.respons.transaksi[0]!;
    expect(jual).toMatchObject({ item: 'es teh', jumlah: 20 });
    expect(hitungTotalDariTeks(jual)!.total / 20).toBe(5_000);
    // Satu gerobak di Cara kerja. Yang di hero bagian dari gambar warung (TokoHero.test.tsx).
    expect(screen.getByText('5 RIBU').closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('memperkenalkan empat modul dan menyertakan sumber untuk setiap angka (LAN-01, LAN-02)', () => {
    tiruMatchMedia(true);
    renderLanding();
    const modul = screen.getByRole('region', { name: /satu teman/i });
    for (const nama of ['Cekin', 'Catetin', 'Ramein', 'Siapin']) {
      expect(within(modul).getByRole('link', { name: new RegExp(nama) })).toBeInTheDocument();
    }
    expect(screen.getByText(/DSInnovate, 2023/)).toBeInTheDocument();
  });

  it('penafian cukup sekali di footer, penjelasan AI ada di Tanya jawab (LAN-04)', () => {
    tiruMatchMedia(true);
    renderLanding();
    const penafian = screen.getAllByText(/bukan penasihat keuangan, pajak, atau hukum/);
    expect(penafian).toHaveLength(1);
    expect(screen.getByRole('contentinfo')).toContainElement(penafian[0]!);
    expect(screen.getByText(/diproses layanan AI pihak ketiga/)).toBeInTheDocument();
    expect(screen.getByText(/tidak menjamin pinjaman disetujui/)).toBeInTheDocument();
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

  it('Lenis yang baru siap tidak merender ulang isi halaman', () => {
    tiruMatchMedia(false);
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    );
    let jumlahRender = 0;
    const Isi = () => {
      useGulirKe();
      jumlahRender += 1;
      return null;
    };
    render(
      <LandingLayout>
        <Isi />
      </LandingLayout>,
    );
    expect(document.documentElement).toHaveClass('lenis');
    expect(jumlahRender).toBe(1);
  });

  it('identitas tim tampil, GitHub jadi tautan aman, video belum ada jadi tidak ditampilkan (LAN-04)', () => {
    tiruMatchMedia(true);
    renderLanding();
    expect(screen.getByText(/Tim PastiMenang · SMKN 4 Bandung/)).toBeInTheDocument();
    const github = screen.getByRole('link', { name: 'GitHub' });
    expect(github).toHaveAttribute('href', 'https://github.com/hasbywira90/BANTUIN');
    expect(github).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.queryByText(/\[ISI/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Tonton demo|Video demo|segera hadir/)).not.toBeInTheDocument();
  });

  it('adaTautan menolak penanda [ISI, null, dan URL non-https (LAN-04)', () => {
    expect(adaTautan('[ISI URL GitHub]')).toBe(false);
    expect(adaTautan(null)).toBe(false);
    expect(adaTautan('http://contoh.id')).toBe(false);
    expect(adaTautan('https://github.com/hasbywira90/BANTUIN')).toBe(true);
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
