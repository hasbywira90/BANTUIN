import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BilahInputChat, CATATAN_SUARA } from '../../components/cilin/BilahInputChat.js';
import { PESAN_GALAT_SUARA } from '../../hooks/usePengenalSuara.js';

/** Tiruan `SpeechRecognition`: menyimpan instans terakhir agar uji bisa memicu peristiwanya. */
class PengenalTiruan {
  static terakhir: PengenalTiruan | null = null;
  lang = '';
  interimResults = false;
  continuous = true;
  maxAlternatives = 0;
  onresult: ((e: unknown) => void) | null = null;
  onerror: ((e: { error: string }) => void) | null = null;
  onend: (() => void) | null = null;
  start = vi.fn();
  stop = vi.fn(() => this.onend?.());
  abort = vi.fn();
  constructor() {
    PengenalTiruan.terakhir = this;
  }
  ucap(...potongan: string[]) {
    const results = potongan.map((t) => Object.assign([{ transcript: t }], { isFinal: true }));
    this.onresult?.({ results });
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
  PengenalTiruan.terakhir = null;
});

const pasang = () => {
  vi.stubGlobal('webkitSpeechRecognition', PengenalTiruan);
  const onKirim = vi.fn();
  render(<BilahInputChat label="Ketik transaksi" suara onKirim={onKirim} />);
  return onKirim;
};

describe('Input suara (CAT-13)', () => {
  it('ucapan mengisi kolom (id-ID) tanpa terkirim otomatis; Kirim tetap ditekan pengguna', async () => {
    const onKirim = pasang();
    const mik = screen.getByRole('button', { name: 'Bicara' });
    expect(mik).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(mik);
    const p = PengenalTiruan.terakhir!;
    expect(p.lang).toBe('id-ID');
    expect(p.start).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Berhenti mendengarkan' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('status')).toHaveTextContent(CATATAN_SUARA);

    act(() => p.ucap('jual 20 es teh', ' 5 ribuan'));
    expect(screen.getByLabelText('Ketik transaksi')).toHaveValue('jual 20 es teh 5 ribuan');
    act(() => p.onend?.());
    expect(screen.getByRole('button', { name: 'Bicara' })).toBeInTheDocument();
    expect(onKirim).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Kirim' }));
    expect(onKirim).toHaveBeenCalledWith('jual 20 es teh 5 ribuan');
  });

  it('ucapan ditambahkan di belakang teks yang sudah diketik', async () => {
    pasang();
    await userEvent.type(screen.getByLabelText('Ketik transaksi'), 'tadi');
    await userEvent.click(screen.getByRole('button', { name: 'Bicara' }));
    act(() => PengenalTiruan.terakhir!.ucap('jual 5 es teh'));
    expect(screen.getByLabelText('Ketik transaksi')).toHaveValue('tadi jual 5 es teh');
  });

  it('izin mikrofon ditolak → pesan jelas', async () => {
    pasang();
    await userEvent.click(screen.getByRole('button', { name: 'Bicara' }));
    act(() => {
      PengenalTiruan.terakhir!.onerror?.({ error: 'not-allowed' });
      PengenalTiruan.terakhir!.onend?.();
    });
    expect(screen.getByRole('status')).toHaveTextContent(PESAN_GALAT_SUARA['not-allowed']!);
  });

  it('browser tanpa pengenal suara: tombol mikrofon tidak tampil', () => {
    render(<BilahInputChat label="Ketik transaksi" suara onKirim={() => {}} />);
    expect(screen.queryByRole('button', { name: 'Bicara' })).not.toBeInTheDocument();
  });

  it('tanpa prop suara: tombol mikrofon tidak tampil walau didukung', () => {
    vi.stubGlobal('webkitSpeechRecognition', PengenalTiruan);
    render(<BilahInputChat label="Ketik transaksi" onKirim={() => {}} />);
    expect(screen.queryByRole('button', { name: 'Bicara' })).not.toBeInTheDocument();
  });
});
