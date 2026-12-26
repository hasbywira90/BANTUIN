/**
 * Input suara (PRD CAT-13, ADR-018) lewat Web Speech API bawaan browser, bahasa `id-ID`.
 * Teks hasil hanya mengisi kolom; pengguna tetap menekan Kirim sendiri. Tanpa pustaka tambahan.
 * Di Chrome, audio diolah layanan Google; karena itu tombol mati saat luring dan ada catatan privasi.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

interface AlternatifSuara {
  transcript: string;
}
interface HasilSuara {
  readonly length: number;
  readonly isFinal: boolean;
  readonly [i: number]: AlternatifSuara;
}
interface PeristiwaHasilSuara {
  readonly results: { readonly length: number; readonly [i: number]: HasilSuara };
}
interface PeristiwaGalatSuara {
  readonly error: string;
}

/** Bagian `SpeechRecognition` yang dipakai (tipe DOM belum seragam antarperamban). */
export interface PengenalSuara {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: PeristiwaHasilSuara) => void) | null;
  onerror: ((e: PeristiwaGalatSuara) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
export type KonstruktorPengenalSuara = new () => PengenalSuara;

export function ambilPengenalSuara(): KonstruktorPengenalSuara | null {
  // Browser hanya mengizinkan mikrofon di HTTPS dan localhost, jadi tombolnya tidak ditawarkan.
  if (typeof window === 'undefined' || window.isSecureContext === false) return null;
  const w = window as unknown as {
    SpeechRecognition?: KonstruktorPengenalSuara;
    webkitSpeechRecognition?: KonstruktorPengenalSuara;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const PESAN_GALAT_SUARA: Record<string, string> = {
  'not-allowed': 'Izin mikrofon belum diberikan. Izinkan dulu di pengaturan browser ya, Kak.',
  'service-not-allowed':
    'Izin mikrofon belum diberikan. Izinkan dulu di pengaturan browser ya, Kak.',
  'no-speech': 'Suaranya belum kedengaran. Coba lagi lebih dekat ke HP, Kak.',
  'audio-capture': 'Mikrofon tidak ditemukan. Ketik saja dulu ya, Kak.',
  network: 'Pengenal suara butuh internet, Kak.',
};
const PESAN_GALAT_LAIN = 'Suaranya belum bisa kukenali. Ketik saja dulu ya, Kak.';

export type StatusSuara = 'diam' | 'mendengar';

export interface OpsiPengenalSuara {
  /** Dipanggil setiap ada teks baru (sementara atau final), berisi seluruh ucapan sesi ini. */
  onTeks: (teks: string) => void;
}

export function usePengenalSuara({ onTeks }: OpsiPengenalSuara) {
  const [didukung] = useState(() => ambilPengenalSuara() !== null);
  const [status, setStatus] = useState<StatusSuara>('diam');
  const [galat, setGalat] = useState<string | null>(null);
  const pengenal = useRef<PengenalSuara | null>(null);
  const onTeksRef = useRef(onTeks);
  useEffect(() => {
    onTeksRef.current = onTeks;
  }, [onTeks]);

  useEffect(() => () => pengenal.current?.abort(), []);

  const berhenti = useCallback(() => pengenal.current?.stop(), []);

  const mulai = useCallback(() => {
    const Konstruktor = ambilPengenalSuara();
    if (!Konstruktor || pengenal.current) return;
    const p = new Konstruktor();
    p.lang = 'id-ID';
    p.interimResults = true;
    p.continuous = false;
    p.maxAlternatives = 1;
    p.onresult = (e) => {
      let teks = '';
      for (let i = 0; i < e.results.length; i++) teks += e.results[i]?.[0]?.transcript ?? '';
      onTeksRef.current(teks.trim());
    };
    p.onerror = (e) => {
      if (e.error !== 'aborted') setGalat(PESAN_GALAT_SUARA[e.error] ?? PESAN_GALAT_LAIN);
    };
    p.onend = () => {
      pengenal.current = null;
      setStatus('diam');
    };
    pengenal.current = p;
    setGalat(null);
    setStatus('mendengar');
    try {
      p.start();
    } catch {
      pengenal.current = null;
      setStatus('diam');
      setGalat(PESAN_GALAT_LAIN);
    }
  }, []);

  return { didukung, status, galat, mulai, berhenti };
}
