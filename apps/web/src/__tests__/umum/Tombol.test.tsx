import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { Tombol } from '../../components/umum/Tombol.js';

it('saat memuat, tombol tetap memegang fokus dan tekanan berikutnya diabaikan', async () => {
  const kirim = vi.fn((e: { preventDefault: () => void }) => e.preventDefault());
  const klik = vi.fn();
  const isi = (memuat: boolean) => (
    <form onSubmit={kirim}>
      <Tombol type="submit" memuat={memuat} onClick={klik}>
        Kirim
      </Tombol>
    </form>
  );
  const { rerender } = render(isi(false));
  await userEvent.click(screen.getByRole('button', { name: 'Kirim' }));
  rerender(isi(true));

  const tombol = screen.getByRole('button', { name: 'Kirim' });
  expect(tombol).not.toHaveAttribute('disabled');
  expect(tombol).toHaveAttribute('aria-disabled', 'true');
  expect(tombol).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  expect(klik).toHaveBeenCalledOnce();
  expect(kirim).toHaveBeenCalledOnce();
});
