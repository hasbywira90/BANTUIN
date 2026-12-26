import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { KolomUang, tampilKolomUang, uraiKolomUang } from '../../components/umum/KolomUang.js';

function Bungkus({
  onUbah,
  awal = null,
}: {
  onUbah: (n: number | null) => void;
  awal?: number | null;
}) {
  const [nilai, setNilai] = useState<number | null>(awal);
  return (
    <KolomUang
      label="Harga"
      nilai={nilai}
      onUbah={(n) => {
        setNilai(n);
        onUbah(n);
      }}
      galat={nilai === 0 ? 'Harga tidak boleh 0' : null}
    />
  );
}

describe('KolomUang', () => {
  it('mengurai digit saja dan menampilkan pemisah ribuan', () => {
    expect(uraiKolomUang('Rp 15.000')).toBe(15_000);
    expect(uraiKolomUang('abc')).toBeNull();
    expect(tampilKolomUang(1_250_000)).toBe('1.250.000');
  });

  it('label terhubung, inputmode numeric, ketikan diformat dan dikirim sebagai bilangan bulat', async () => {
    const onUbah = vi.fn();
    render(<Bungkus onUbah={onUbah} />);
    const kolom = screen.getByLabelText('Harga');
    expect(kolom).toHaveAttribute('inputmode', 'numeric');
    await userEvent.type(kolom, '15000');
    expect(kolom).toHaveValue('15.000');
    expect(onUbah).toHaveBeenLastCalledWith(15_000);
    await userEvent.clear(kolom);
    expect(onUbah).toHaveBeenLastCalledWith(null);
  });

  it('galat tampil di bawah kolom dan terhubung lewat aria-describedby', async () => {
    render(<Bungkus onUbah={() => {}} awal={5} />);
    const kolom = screen.getByLabelText('Harga');
    await userEvent.clear(kolom);
    await userEvent.type(kolom, '0');
    const galat = screen.getByRole('alert');
    expect(galat).toHaveTextContent('Harga tidak boleh 0');
    expect(kolom).toHaveAttribute('aria-invalid', 'true');
    expect(kolom.getAttribute('aria-describedby')).toContain(galat.id);
  });

  it('nilai dari luar ikut tampil', () => {
    const { rerender } = render(<KolomUang label="Harga" nilai={1000} onUbah={() => {}} />);
    rerender(<KolomUang label="Harga" nilai={3000} onUbah={() => {}} />);
    expect(screen.getByLabelText('Harga')).toHaveValue('3.000');
  });
});
